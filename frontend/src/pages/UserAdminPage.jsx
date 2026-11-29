import { useMemo, useState } from 'react';
import {
  Box,
  Button,
  Card,
  Chip,
  IconButton,
  Skeleton,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tooltip,
} from '@mui/material';
import PersonAddIcon from '@mui/icons-material/PersonAddAlt';
import EditIcon from '@mui/icons-material/EditOutlined';
import SearchOffIcon from '@mui/icons-material/SearchOff';
import { api } from '../api/client';
import { useAuth } from '../auth/AuthContext';
import useDocumentTitle from '../hooks/useDocumentTitle';
import useRequest from '../hooks/useRequest';
import { useNotify } from '../notifications/NotificationContext';
import EmptyState from '../components/EmptyState';
import ErrorAlert from '../components/ErrorAlert';
import PageHeader from '../components/PageHeader';
import SearchField from '../components/SearchField';
import { UserLabel } from '../components/UserAvatar';
import UserDialog from '../components/UserDialog';
import { matchesSearch, ROLE_LABELS } from '../utils/format';
import { visuallyHidden } from '../utils/a11y';

// Rollen farblich unterscheidbar, Text bleibt die eigentliche Information
const ROLE_STYLES = {
  ADMIN: { bgcolor: '#ede9fe', color: '#5b21b6' },
  PROJECT_LEAD: { bgcolor: '#e0e7ff', color: '#3730a3' },
  EMPLOYEE: { bgcolor: '#f3f4f6', color: '#374151' },
};

/** Benutzerverwaltung für die Administration (US-01). */
export default function UserAdminPage() {
  useDocumentTitle('Benutzer');
  const { user: me } = useAuth();
  const notify = useNotify();
  const users = useRequest(() => api.adminListUsers(), []);
  const [search, setSearch] = useState('');
  const [dialog, setDialog] = useState(null); // { user } oder { user: null } für neu

  const filtered = useMemo(
    () =>
      (users.data ?? []).filter((u) =>
        matchesSearch(search, u.fullName, u.username, u.email, ROLE_LABELS[u.role]),
      ),
    [users.data, search],
  );
  const activeCount = (users.data ?? []).filter((u) => u.active).length;

  const afterSaved = (isNew) => (saved) => {
    setDialog(null);
    notify(isNew ? `Benutzer „${saved.username}“ wurde angelegt.` : 'Änderungen wurden gespeichert.');
    users.reload();
  };

  return (
    <>
      <PageHeader
        title="Benutzer"
        subtitle={
          users.data
            ? `${users.data.length} Konten, davon ${activeCount} aktiv`
            : 'Konten, Rollen und Zugänge verwalten'
        }
        actions={
          <Button variant="contained" startIcon={<PersonAddIcon />} onClick={() => setDialog({ user: null })}>
            Benutzer anlegen
          </Button>
        }
      />

      <ErrorAlert error={users.error} onRetry={users.reload} sx={{ mb: 2 }} />

      <Card>
        <Box sx={{ p: { xs: 2, sm: 2.5 } }}>
          <SearchField
            value={search}
            onChange={setSearch}
            label="Benutzer durchsuchen"
            placeholder="Benutzer durchsuchen"
            sx={{ width: { xs: '100%', sm: 360 } }}
          />
        </Box>

        {users.loading && !users.data ? (
          <Box sx={{ px: 2.5, pb: 2 }}>
            {[1, 2, 3, 4].map((n) => (
              <Skeleton key={n} height={52} />
            ))}
          </Box>
        ) : filtered.length === 0 && users.data ? (
          <EmptyState
            compact
            icon={<SearchOffIcon />}
            title="Keine Treffer"
            text={`Kein Konto passt zu „${search}“.`}
            action={<Button onClick={() => setSearch('')}>Suche zurücksetzen</Button>}
          />
        ) : (
          <TableContainer>
            <Table aria-label="Benutzer">
              <TableHead>
                <TableRow>
                  <TableCell>Name</TableCell>
                  <TableCell sx={{ display: { xs: 'none', sm: 'table-cell' } }}>Benutzername</TableCell>
                  <TableCell sx={{ display: { xs: 'none', md: 'table-cell' } }}>E-Mail</TableCell>
                  <TableCell>Rolle</TableCell>
                  <TableCell sx={{ display: { xs: 'none', sm: 'table-cell' } }}>Status</TableCell>
                  <TableCell align="right" sx={{ width: 56 }}>
                    <Box component="span" sx={visuallyHidden}>
                      Aktionen
                    </Box>
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filtered.map((u) => (
                  <TableRow key={u.id} hover>
                    <TableCell sx={{ py: 1.5, maxWidth: 260 }}>
                      <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                        <UserLabel
                          name={u.fullName}
                          secondary={
                            <Box component="span" sx={{ display: { sm: 'none' } }}>
                              @{u.username}
                              {!u.active && ' · deaktiviert'}
                            </Box>
                          }
                          muted={!u.active}
                          size={32}
                        />
                        {u.id === me.id && <Chip label="Sie" size="small" variant="outlined" />}
                      </Stack>
                    </TableCell>
                    <TableCell sx={{ display: { xs: 'none', sm: 'table-cell' }, color: 'text.secondary' }}>
                      @{u.username}
                    </TableCell>
                    <TableCell sx={{ display: { xs: 'none', md: 'table-cell' }, color: 'text.secondary' }}>
                      {u.email}
                    </TableCell>
                    <TableCell>
                      <Chip size="small" label={ROLE_LABELS[u.role]} sx={ROLE_STYLES[u.role]} />
                    </TableCell>
                    <TableCell sx={{ display: { xs: 'none', sm: 'table-cell' } }}>
                      <Chip
                        size="small"
                        label={u.active ? 'Aktiv' : 'Deaktiviert'}
                        sx={u.active ? { bgcolor: '#dcfce7', color: '#166534' } : { bgcolor: '#f3f4f6', color: '#6b7280' }}
                      />
                    </TableCell>
                    <TableCell align="right">
                      <Tooltip title="Benutzer bearbeiten">
                        <IconButton
                          size="small"
                          onClick={() => setDialog({ user: u })}
                          aria-label={`Benutzer ${u.fullName} bearbeiten`}
                        >
                          <EditIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Card>

      {dialog && (
        <UserDialog
          user={dialog.user}
          isSelf={dialog.user?.id === me.id}
          onClose={() => setDialog(null)}
          onSaved={afterSaved(!dialog.user)}
        />
      )}
    </>
  );
}
