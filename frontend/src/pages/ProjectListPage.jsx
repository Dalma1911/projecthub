import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Box, Button, Card, FormControlLabel, Skeleton, Stack, Switch, Typography } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import FolderIcon from '@mui/icons-material/FolderOutlined';
import ChecklistIcon from '@mui/icons-material/ChecklistOutlined';
import DonutIcon from '@mui/icons-material/DonutLargeOutlined';
import WarningIcon from '@mui/icons-material/ReportProblemOutlined';
import SearchOffIcon from '@mui/icons-material/SearchOff';
import { api } from '../api/client';
import { useAuth } from '../auth/AuthContext';
import useDocumentTitle from '../hooks/useDocumentTitle';
import useRequest from '../hooks/useRequest';
import { useNotify } from '../notifications/NotificationContext';
import EmptyState from '../components/EmptyState';
import ErrorAlert from '../components/ErrorAlert';
import PageHeader from '../components/PageHeader';
import ProjectCard from '../components/ProjectCard';
import ProjectDialog from '../components/ProjectDialog';
import SearchField from '../components/SearchField';
import { matchesSearch, projectStats } from '../utils/format';

const SUBTITLES = {
  ADMIN: 'Alle Projekte Ihres Unternehmens',
  PROJECT_LEAD: 'Projekte, die Sie leiten oder in denen Sie mitarbeiten',
  EMPLOYEE: 'Projekte, denen Sie zugeordnet sind',
};

/** Projektübersicht: Kennzahlen und alle sichtbaren Projekte als Karten (US-06, US-08). */
export default function ProjectListPage() {
  useDocumentTitle('Projekte');
  const { user, hasRole } = useAuth();
  const navigate = useNavigate();
  const notify = useNotify();
  const [includeArchived, setIncludeArchived] = useState(false);
  const [search, setSearch] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const projects = useRequest(() => api.listProjects(includeArchived), [includeArchived]);
  const canCreate = hasRole('ADMIN', 'PROJECT_LEAD');

  const stats = useMemo(() => projectStats(projects.data), [projects.data]);
  const filtered = useMemo(
    () => (projects.data ?? []).filter((p) => matchesSearch(search, p.name, p.description, p.lead.fullName)),
    [projects.data, search],
  );
  const loadingFirstTime = projects.loading && !projects.data;

  return (
    <>
      <PageHeader
        title="Projekte"
        subtitle={SUBTITLES[user.role]}
        actions={
          canCreate && (
            <Button variant="contained" startIcon={<AddIcon />} onClick={() => setDialogOpen(true)}>
              Neues Projekt
            </Button>
          )
        }
      />

      <ErrorAlert error={projects.error} onRetry={projects.reload} sx={{ mb: 2 }} />

      {/* Kennzahlen über alle aktiven, sichtbaren Projekte */}
      <Box
        component="section"
        aria-label="Kennzahlen"
        sx={{ display: 'grid', gap: 2, mb: 3, gridTemplateColumns: { xs: 'repeat(2, 1fr)', md: 'repeat(4, 1fr)' } }}
      >
        <StatCard icon={<FolderIcon />} label="Aktive Projekte" value={stats.activeProjects} loading={loadingFirstTime} />
        <StatCard icon={<ChecklistIcon />} label="Offene Aufgaben" value={stats.openTasks} loading={loadingFirstTime} />
        <StatCard
          icon={<DonutIcon />}
          label="Erledigt gesamt"
          value={`${stats.percent} %`}
          loading={loadingFirstTime}
          color="#16a34a"
        />
        <StatCard
          icon={<WarningIcon />}
          label="Überfällige Projekte"
          value={stats.overdueProjects}
          loading={loadingFirstTime}
          color={stats.overdueProjects > 0 ? '#dc2626' : '#6b7280'}
        />
      </Box>

      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={{ xs: 1, sm: 2 }}
        sx={{ mb: 2, alignItems: { xs: 'stretch', sm: 'center' } }}
      >
        <SearchField
          value={search}
          onChange={setSearch}
          label="Projekte durchsuchen"
          placeholder="Projekte durchsuchen"
          sx={{ flexGrow: { sm: 0 }, width: { sm: 340 } }}
        />
        <Box sx={{ flexGrow: 1 }} />
        <FormControlLabel
          control={<Switch checked={includeArchived} onChange={(e) => setIncludeArchived(e.target.checked)} />}
          label="Archivierte anzeigen"
        />
      </Stack>

      {loadingFirstTime && (
        <CardGrid>
          {[1, 2, 3].map((n) => (
            <Box component="li" key={n}>
              <Skeleton variant="rounded" height={230} sx={{ borderRadius: '12px' }} />
            </Box>
          ))}
        </CardGrid>
      )}

      {projects.data?.length === 0 && (
        <Card>
          <EmptyState
            icon={<FolderIcon />}
            title="Noch keine Projekte"
            text={
              canCreate
                ? 'Legen Sie das erste Projekt an und ordnen Sie Mitarbeitende zu.'
                : 'Sobald Sie einem Projekt zugeordnet werden, erscheint es hier.'
            }
            action={
              canCreate && (
                <Button variant="contained" startIcon={<AddIcon />} onClick={() => setDialogOpen(true)}>
                  Neues Projekt
                </Button>
              )
            }
          />
        </Card>
      )}

      {projects.data?.length > 0 && filtered.length === 0 && (
        <Card>
          <EmptyState
            icon={<SearchOffIcon />}
            title="Keine Treffer"
            text={`Kein Projekt passt zu „${search}“.`}
            action={<Button onClick={() => setSearch('')}>Suche zurücksetzen</Button>}
            compact
          />
        </Card>
      )}

      {filtered.length > 0 && (
        <CardGrid label="Projektliste">
          {filtered.map((p) => (
            <Box component="li" key={p.id}>
              <ProjectCard project={p} />
            </Box>
          ))}
        </CardGrid>
      )}

      {dialogOpen && (
        <ProjectDialog
          onClose={() => setDialogOpen(false)}
          onSaved={(saved) => {
            setDialogOpen(false);
            notify(`Projekt „${saved.name}“ wurde angelegt.`);
            navigate(`/projects/${saved.id}`);
          }}
        />
      )}
    </>
  );
}

/** Raster für die Projektkarten: so viele Spalten, wie bei mindestens 320 px Breite passen */
function CardGrid({ label, children }) {
  return (
    <Box
      component="ul"
      aria-label={label}
      sx={{
        listStyle: 'none',
        p: 0,
        m: 0,
        display: 'grid',
        gap: 2,
        gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 320px), 1fr))',
      }}
    >
      {children}
    </Box>
  );
}

/** Kennzahl mit Symbol. Auf dem Handy steht das Symbol über dem Wert, damit die Beschriftung Platz hat. */
function StatCard({ icon, label, value, loading, color = '#4f46e5' }) {
  return (
    <Card
      sx={{
        p: { xs: 1.75, sm: 2.25 },
        display: 'flex',
        flexDirection: { xs: 'column', sm: 'row' },
        alignItems: { xs: 'flex-start', sm: 'center' },
        gap: { xs: 1, sm: 2 },
      }}
    >
      <Box
        sx={{
          width: { xs: 36, sm: 44 },
          height: { xs: 36, sm: 44 },
          borderRadius: '10px',
          display: 'grid',
          placeItems: 'center',
          flexShrink: 0,
          color,
          bgcolor: `${color}14`,
          '& svg': { fontSize: { xs: 20, sm: 24 } },
        }}
      >
        {icon}
      </Box>
      <Box sx={{ minWidth: 0 }}>
        <Typography variant="h5" component="p" sx={{ lineHeight: 1.1 }}>
          {loading ? <Skeleton width={36} /> : value}
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ whiteSpace: { sm: 'nowrap' } }}>
          {label}
        </Typography>
      </Box>
    </Card>
  );
}
