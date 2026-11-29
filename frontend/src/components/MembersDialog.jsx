import { useState } from 'react';
import {
  Button,
  Checkbox,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  useMediaQuery,
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { api } from '../api/client';
import useRequest from '../hooks/useRequest';
import useSubmit from '../hooks/useSubmit';
import { ROLE_LABELS } from '../utils/format';
import ErrorAlert from './ErrorAlert';
import UserAvatar from './UserAvatar';

/**
 * Mitarbeitende einem Projekt zuordnen (US-03). Mehrfachauswahl aus allen aktiven Benutzern.
 * Die Projektleitung ist immer Mitglied und kann nicht abgewählt werden.
 */
export default function MembersDialog({ project, onClose, onSaved }) {
  const fullScreen = useMediaQuery(useTheme().breakpoints.down('sm'));
  const users = useRequest(() => api.listActiveUsers(), []);
  const { submit, submitting, error } = useSubmit();
  const [selected, setSelected] = useState(() => new Set(project.members.map((m) => m.id)));

  const toggle = (id) => {
    if (id === project.lead.id) return;
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleSave = async () => {
    const saved = await submit(() => api.setMembers(project.id, [...selected]));
    if (saved) onSaved(saved);
  };

  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="xs" fullScreen={fullScreen} aria-labelledby="members-title">
      <DialogTitle id="members-title">Mitglieder zuordnen</DialogTitle>
      <DialogContent dividers>
        <DialogContentText sx={{ mb: 1 }}>
          Mitglieder sehen das Projekt und können Aufgaben bearbeiten. Aufgaben von entfernten Mitgliedern
          verlieren ihre Zuständigkeit.
        </DialogContentText>
        <ErrorAlert error={error ?? users.error} sx={{ mb: 1 }} />
        {users.loading && !users.data && <CircularProgress size={28} sx={{ display: 'block', mx: 'auto', my: 2 }} />}
        <List dense aria-label="Benutzer">
          {(users.data ?? []).map((u) => {
            const isLead = u.id === project.lead.id;
            const labelId = `member-${u.id}`;
            return (
              <ListItem key={u.id} disablePadding>
                <ListItemButton onClick={() => toggle(u.id)} disabled={isLead}>
                  <ListItemIcon sx={{ minWidth: 36 }}>
                    <Checkbox
                      edge="start"
                      checked={isLead || selected.has(u.id)}
                      tabIndex={-1}
                      disableRipple
                      slotProps={{ input: { 'aria-labelledby': labelId } }}
                    />
                  </ListItemIcon>
                  <UserAvatar name={u.fullName} size={32} sx={{ mr: 1.5 }} />
                  <ListItemText
                    id={labelId}
                    primary={u.fullName}
                    secondary={isLead ? 'Projektleitung (immer Mitglied)' : ROLE_LABELS[u.role]}
                  />
                </ListItemButton>
              </ListItem>
            );
          })}
        </List>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} color="inherit">Abbrechen</Button>
        <Button onClick={handleSave} variant="contained" disabled={submitting || !users.data}>
          Speichern
        </Button>
      </DialogActions>
    </Dialog>
  );
}
