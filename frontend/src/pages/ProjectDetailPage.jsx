import { useMemo, useState } from 'react';
import { Link as RouterLink, useParams } from 'react-router-dom';
import {
  Alert,
  Box,
  Breadcrumbs,
  Button,
  Card,
  Chip,
  Divider,
  Link,
  Skeleton,
  Stack,
  Tab,
  Tabs,
  Typography,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/EditOutlined';
import GroupIcon from '@mui/icons-material/GroupOutlined';
import ArchiveIcon from '@mui/icons-material/ArchiveOutlined';
import UnarchiveIcon from '@mui/icons-material/UnarchiveOutlined';
import LockIcon from '@mui/icons-material/LockOutlined';
import { api } from '../api/client';
import useDocumentTitle from '../hooks/useDocumentTitle';
import useRequest from '../hooks/useRequest';
import { useNotify } from '../notifications/NotificationContext';
import ConfirmDialog from '../components/ConfirmDialog';
import EmptyState from '../components/EmptyState';
import ErrorAlert from '../components/ErrorAlert';
import MembersDialog from '../components/MembersDialog';
import ProgressBar from '../components/ProgressBar';
import ProjectDialog from '../components/ProjectDialog';
import SearchField from '../components/SearchField';
import StatusChip from '../components/StatusChip';
import TaskDialog from '../components/TaskDialog';
import TaskTable from '../components/TaskTable';
import { UserLabel } from '../components/UserAvatar';
import { formatPeriod, isProjectOverdue, matchesSearch, TASK_STATUS, TASK_STATUS_LABELS } from '../utils/format';

const FILTERS = ['ALL', ...TASK_STATUS];

/**
 * Projektdetail: Aufgabenliste links, Fortschritt, Details und Mitglieder rechts.
 * Statuswechsel direkt in der Liste (US-05), Filter nach Status über Tabs.
 */
export default function ProjectDetailPage() {
  const { id } = useParams();
  const notify = useNotify();
  const project = useRequest(() => api.getProject(id), [id]);
  const tasks = useRequest(() => api.listTasks(id), [id]);
  const [filter, setFilter] = useState('ALL');
  const [search, setSearch] = useState('');
  const [dialog, setDialog] = useState(null); // 'edit' | 'members' | 'archive' | { task }
  const [busy, setBusy] = useState(false);
  useDocumentTitle(project.data?.name ?? 'Projekt');

  const counts = useMemo(() => {
    const result = { ALL: 0, OPEN: 0, IN_PROGRESS: 0, DONE: 0 };
    (tasks.data ?? []).forEach((t) => {
      result.ALL += 1;
      result[t.status] += 1;
    });
    return result;
  }, [tasks.data]);

  const visibleTasks = useMemo(
    () =>
      (tasks.data ?? []).filter(
        (t) =>
          (filter === 'ALL' || t.status === filter) &&
          matchesSearch(search, t.title, t.description, t.assignee?.fullName),
      ),
    [tasks.data, filter, search],
  );

  // 403/404 beim Laden: Hinweis statt Seite (z. B. fremdes Projekt per URL aufgerufen)
  if (project.error && !project.data) {
    return (
      <Card>
        <EmptyState
          icon={<LockIcon />}
          title={project.error.status === 404 ? 'Projekt nicht gefunden' : 'Kein Zugriff'}
          text={project.error.message}
          action={
            <Button component={RouterLink} to="/projects" variant="contained">
              Zur Projektübersicht
            </Button>
          }
        />
      </Card>
    );
  }

  if (!project.data) return <DetailSkeleton />;

  const p = project.data;
  const archived = p.status === 'ARCHIVED';
  const overdue = isProjectOverdue(p);

  // Status sofort in der Liste ändern und bei einem Fehler zurücksetzen (optimistische Aktualisierung)
  const changeStatus = async (task, status) => {
    const previous = task.status;
    tasks.update((list) => list.map((t) => (t.id === task.id ? { ...t, status } : t)));
    try {
      const updated = await api.changeTaskStatus(task.id, status);
      tasks.update((list) => list.map((t) => (t.id === updated.id ? updated : t)));
      notify(`„${task.title}“: ${TASK_STATUS_LABELS[status]}`);
      project.reload(); // Fortschritt neu berechnen lassen
    } catch (e) {
      tasks.update((list) => list.map((t) => (t.id === task.id ? { ...t, status: previous } : t)));
      notify(e.message, 'error');
    }
  };

  const toggleArchive = async () => {
    setBusy(true);
    try {
      const updated = archived ? await api.restoreProject(p.id) : await api.archiveProject(p.id);
      project.update(() => updated);
      notify(archived ? 'Projekt wurde reaktiviert.' : 'Projekt wurde archiviert.');
    } catch (e) {
      notify(e.message, 'error');
    } finally {
      setBusy(false);
      setDialog(null);
    }
  };

  const afterProjectSaved = (message) => (saved) => {
    project.update(() => saved);
    setDialog(null);
    notify(message);
    tasks.reload(); // entfernte Mitglieder verlieren ihre Aufgaben-Zuständigkeit
  };

  const afterTaskSaved = (isNew) => () => {
    setDialog(null);
    notify(isNew ? 'Aufgabe wurde angelegt.' : 'Aufgabe wurde gespeichert.');
    tasks.reload();
    project.reload();
  };

  const openTask = archived ? undefined : (task) => setDialog({ task });

  return (
    <>
      {/* Kopf: Brotkrumen, Status, Titel und Aktionen */}
      <Breadcrumbs aria-label="Brotkrumen-Navigation" sx={{ mb: 1.5 }}>
        <Link component={RouterLink} to="/projects" underline="hover" color="inherit">
          Projekte
        </Link>
        <Typography color="text.primary" noWrap sx={{ maxWidth: { xs: 200, sm: 'none' } }}>
          {p.name}
        </Typography>
      </Breadcrumbs>

      <Stack
        direction={{ xs: 'column', md: 'row' }}
        spacing={2}
        sx={{ mb: 3, alignItems: { xs: 'stretch', md: 'flex-start' } }}
      >
        <Box sx={{ flexGrow: 1, minWidth: 0 }}>
          <Stack direction="row" spacing={1} sx={{ mb: 1 }}>
            <StatusChip status={p.status} />
            {overdue && <Chip size="small" label="Überfällig" color="error" variant="outlined" />}
          </Stack>
          <Typography variant="h4" component="h1" sx={{ wordBreak: 'break-word' }}>
            {p.name}
          </Typography>
          {p.description && (
            <Typography color="text.secondary" sx={{ mt: 1, whiteSpace: 'pre-line', maxWidth: 760 }}>
              {p.description}
            </Typography>
          )}
        </Box>
        {p.canManage && (
          <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: 'wrap', flexShrink: 0 }}>
            <Button variant="outlined" color="inherit" startIcon={<EditIcon />} onClick={() => setDialog('edit')} disabled={archived}>
              Bearbeiten
            </Button>
            <Button variant="outlined" color="inherit" startIcon={<GroupIcon />} onClick={() => setDialog('members')} disabled={archived}>
              Mitglieder
            </Button>
            <Button
              variant="outlined"
              color={archived ? 'primary' : 'warning'}
              startIcon={archived ? <UnarchiveIcon /> : <ArchiveIcon />}
              onClick={() => (archived ? toggleArchive() : setDialog('archive'))}
              disabled={busy}
            >
              {archived ? 'Reaktivieren' : 'Archivieren'}
            </Button>
          </Stack>
        )}
      </Stack>

      {archived && (
        <Alert severity="info" icon={<LockIcon />} sx={{ mb: 3 }}>
          Dieses Projekt ist archiviert und schreibgeschützt.
          {p.canManage && ' Zum Bearbeiten zuerst reaktivieren.'}
        </Alert>
      )}

      {/* Desktop: Aufgaben links, Seitenleiste rechts. Handy: Fortschritt, dann Aufgaben, dann Details und Mitglieder.
          Die letzte Zeile (1fr) nimmt den Platz auf, wenn die Aufgabenliste höher ist als die Seitenleiste. */}
      <Box
        sx={{
          display: 'grid',
          gap: 3,
          alignItems: 'start',
          gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'minmax(0, 1fr) 320px' },
          gridTemplateRows: { md: 'auto auto auto 1fr' },
          gridTemplateAreas: {
            xs: '"progress" "tasks" "details" "members"',
            md: '"tasks progress" "tasks details" "tasks members" "tasks ."',
          },
        }}
      >
        {/* Aufgaben */}
        <Card component="section" aria-labelledby="tasks-heading" sx={{ gridArea: 'tasks' }}>
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={1.5}
            sx={{ p: { xs: 2, sm: 2.5 }, pb: 1, alignItems: { xs: 'stretch', sm: 'center' } }}
          >
            <Typography id="tasks-heading" variant="h6" component="h2" sx={{ flexGrow: 1 }}>
              Aufgaben
            </Typography>
            <SearchField
              value={search}
              onChange={setSearch}
              label="Aufgaben durchsuchen"
              placeholder="Aufgabe suchen"
              sx={{ minWidth: { sm: 200 } }}
            />
            <Button variant="contained" startIcon={<AddIcon />} onClick={() => setDialog({ task: null })} disabled={archived}>
              Neue Aufgabe
            </Button>
          </Stack>

          <Tabs
            value={filter}
            onChange={(_, value) => setFilter(value)}
            variant="scrollable"
            allowScrollButtonsMobile
            aria-label="Aufgaben nach Status filtern"
            sx={{ px: { xs: 1, sm: 1.5 } }}
          >
            {FILTERS.map((f) => (
              <Tab
                key={f}
                value={f}
                label={
                  <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                    <span>{f === 'ALL' ? 'Alle' : TASK_STATUS_LABELS[f]}</span>
                    <Box
                      component="span"
                      sx={{
                        px: 0.75,
                        minWidth: 22,
                        borderRadius: '6px',
                        fontSize: '0.75rem',
                        lineHeight: '20px',
                        bgcolor: filter === f ? 'primary.main' : 'action.selected',
                        color: filter === f ? '#fff' : 'text.secondary',
                      }}
                    >
                      {counts[f]}
                    </Box>
                  </Stack>
                }
              />
            ))}
          </Tabs>
          <Divider />

          <ErrorAlert error={tasks.error} onRetry={tasks.reload} sx={{ m: 2 }} />

          {tasks.loading && !tasks.data ? (
            <Box sx={{ p: 2 }}>
              {[1, 2, 3].map((n) => (
                <Skeleton key={n} height={48} />
              ))}
            </Box>
          ) : visibleTasks.length === 0 ? (
            <EmptyState
              compact
              title={emptyTitle(filter, counts.ALL, search)}
              text={counts.ALL === 0 && !archived ? 'Legen Sie mit „Neue Aufgabe“ die erste Aufgabe an.' : undefined}
            />
          ) : (
            <TaskTable tasks={visibleTasks} readOnly={archived} onStatusChange={changeStatus} onOpen={openTask} />
          )}
        </Card>

        {/* Seitenleiste: Fortschritt, Details, Mitglieder */}
        <Card sx={{ p: 2.5, gridArea: 'progress' }} component="section" aria-labelledby="progress-heading">
          <Typography id="progress-heading" variant="subtitle2" component="h2" sx={{ mb: 1.5 }}>
            Fortschritt
          </Typography>
          <ProgressBar progress={p.progress} />
          <Stack direction="row" spacing={1} sx={{ mt: 2 }}>
            {TASK_STATUS.map((s) => (
              <Box key={s} sx={{ flex: 1, p: 1, borderRadius: '8px', bgcolor: 'grey.50', textAlign: 'center' }}>
                <Typography variant="h6" component="p" sx={{ lineHeight: 1.2 }}>
                  {counts[s]}
                </Typography>
                <Typography variant="caption" color="text.secondary" noWrap component="p">
                  {TASK_STATUS_LABELS[s]}
                </Typography>
              </Box>
            ))}
          </Stack>
        </Card>

        <Card sx={{ p: 2.5, gridArea: 'details' }} component="section" aria-labelledby="details-heading">
          <Typography id="details-heading" variant="subtitle2" component="h2" sx={{ mb: 1.5 }}>
            Details
          </Typography>
          <Stack spacing={1.75}>
            <Box>
              <Typography variant="caption" color="text.secondary" component="p" sx={{ mb: 0.5 }}>
                Projektleitung
              </Typography>
              <UserLabel name={p.lead.fullName} />
            </Box>
            <Box>
              <Typography variant="caption" color="text.secondary" component="p">
                Zeitraum
              </Typography>
              <Typography variant="body2" sx={{ color: overdue ? 'error.main' : 'text.primary', fontWeight: overdue ? 600 : 400 }}>
                {formatPeriod(p.startDate, p.dueDate)}
              </Typography>
            </Box>
          </Stack>
        </Card>

        <Card sx={{ p: 2.5, gridArea: 'members' }} component="section" aria-labelledby="members-heading">
          <Stack direction="row" sx={{ alignItems: 'center', mb: 1.5 }}>
            <Typography id="members-heading" variant="subtitle2" component="h2" sx={{ flexGrow: 1 }}>
              Mitglieder ({p.members.length})
            </Typography>
            {p.canManage && !archived && (
              <Button size="small" onClick={() => setDialog('members')}>
                Verwalten
              </Button>
            )}
          </Stack>
          <Stack component="ul" spacing={1.25} sx={{ listStyle: 'none', m: 0, p: 0 }}>
            {p.members.map((m) => (
              <Box component="li" key={m.id}>
                <UserLabel name={m.fullName} secondary={m.id === p.lead.id ? 'Projektleitung' : undefined} />
              </Box>
            ))}
          </Stack>
        </Card>
      </Box>

      {dialog === 'edit' && (
        <ProjectDialog project={p} onClose={() => setDialog(null)} onSaved={afterProjectSaved('Projekt wurde gespeichert.')} />
      )}
      {dialog === 'members' && (
        <MembersDialog project={p} onClose={() => setDialog(null)} onSaved={afterProjectSaved('Mitglieder wurden gespeichert.')} />
      )}
      <ConfirmDialog
        open={dialog === 'archive'}
        title="Projekt archivieren?"
        text="Archivierte Projekte sind schreibgeschützt und werden in der Übersicht standardmäßig ausgeblendet. Das Projekt kann jederzeit reaktiviert werden."
        confirmLabel="Archivieren"
        confirmColor="warning"
        onConfirm={toggleArchive}
        onClose={() => setDialog(null)}
        busy={busy}
      />
      {dialog && typeof dialog === 'object' && (
        <TaskDialog
          project={p}
          task={dialog.task}
          onClose={() => setDialog(null)}
          onSaved={afterTaskSaved(!dialog.task)}
        />
      )}
    </>
  );
}

function emptyTitle(filter, total, search) {
  if (total === 0) return 'Noch keine Aufgaben';
  if (search.trim()) return `Keine Aufgabe passt zu „${search.trim()}“`;
  return `Keine Aufgaben mit Status „${TASK_STATUS_LABELS[filter]}“`;
}

/** Platzhalter in der Form der Seite, solange das Projekt lädt */
function DetailSkeleton() {
  return (
    <Box aria-busy="true" aria-label="Projekt wird geladen">
      <Skeleton width={160} sx={{ mb: 2 }} />
      <Skeleton width="45%" height={48} sx={{ mb: 3 }} />
      <Box sx={{ display: 'grid', gap: 3, gridTemplateColumns: { xs: '1fr', md: '1fr 320px' } }}>
        <Skeleton variant="rounded" height={320} sx={{ borderRadius: '12px' }} />
        <Skeleton variant="rounded" height={220} sx={{ borderRadius: '12px' }} />
      </Box>
    </Box>
  );
}
