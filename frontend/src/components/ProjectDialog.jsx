import { useEffect, useState } from 'react';
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
  Stack,
  TextField,
  useMediaQuery,
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { api } from '../api/client';
import { useAuth } from '../auth/AuthContext';
import useSubmit from '../hooks/useSubmit';
import { emptyToNull } from '../utils/format';
import ErrorAlert from './ErrorAlert';

/**
 * Projekt anlegen oder bearbeiten (US-02). Ohne "project" wird ein neues Projekt angelegt.
 * Nur die Administration kann eine andere Projektleitung wählen.
 */
export default function ProjectDialog({ project, onClose, onSaved }) {
  const { user, hasRole } = useAuth();
  const isAdmin = hasRole('ADMIN');
  const fullScreen = useMediaQuery(useTheme().breakpoints.down('sm'));
  const { submit, submitting, error, fieldErrors } = useSubmit();
  const [leads, setLeads] = useState([]);
  const [form, setForm] = useState({
    name: project?.name ?? '',
    description: project?.description ?? '',
    startDate: project?.startDate ?? '',
    dueDate: project?.dueDate ?? '',
    leadId: project?.lead?.id ?? user.id,
  });

  // Mögliche Projektleitungen nur für Admins laden
  useEffect(() => {
    if (!isAdmin) return;
    api
      .listActiveUsers()
      .then((users) => setLeads(users.filter((u) => u.role !== 'EMPLOYEE')))
      .catch(() => setLeads([]));
  }, [isAdmin]);

  const change = (field) => (event) => setForm((f) => ({ ...f, [field]: event.target.value }));

  const handleSubmit = async (event) => {
    event.preventDefault();
    const payload = {
      name: form.name,
      description: emptyToNull(form.description),
      startDate: emptyToNull(form.startDate),
      dueDate: emptyToNull(form.dueDate),
      leadId: isAdmin ? form.leadId : null,
    };
    const saved = await submit(() =>
      project ? api.updateProject(project.id, payload) : api.createProject(payload),
    );
    if (saved) onSaved(saved);
  };

  // Allgemeine Meldung nur zeigen, wenn sie nicht schon an einem Feld steht
  const showGeneralError = error && Object.keys(fieldErrors).length === 0;

  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="sm" fullScreen={fullScreen} aria-labelledby="project-dialog-title">
      <form onSubmit={handleSubmit} noValidate>
        <DialogTitle id="project-dialog-title">{project ? 'Projekt bearbeiten' : 'Neues Projekt'}</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            {showGeneralError && <ErrorAlert error={error} />}
            <TextField
              label="Projektname"
              value={form.name}
              onChange={change('name')}
              error={Boolean(fieldErrors.name)}
              helperText={fieldErrors.name}
              required
              autoFocus
              fullWidth
              slotProps={{ htmlInput: { maxLength: 120 } }}
            />
            <TextField
              label="Beschreibung"
              value={form.description}
              onChange={change('description')}
              error={Boolean(fieldErrors.description)}
              helperText={fieldErrors.description}
              multiline
              minRows={3}
              fullWidth
              slotProps={{ htmlInput: { maxLength: 2000 } }}
            />
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
              <TextField
                label="Start"
                type="date"
                value={form.startDate}
                onChange={change('startDate')}
                error={Boolean(fieldErrors.startDate)}
                helperText={fieldErrors.startDate}
                fullWidth
                slotProps={{ inputLabel: { shrink: true } }}
              />
              <TextField
                label="Geplantes Ende"
                type="date"
                value={form.dueDate}
                onChange={change('dueDate')}
                error={Boolean(fieldErrors.dueDate)}
                helperText={fieldErrors.dueDate}
                fullWidth
                slotProps={{ inputLabel: { shrink: true } }}
              />
            </Stack>
            {isAdmin && leads.length > 0 && (
              <TextField
                select
                label="Projektleitung"
                value={form.leadId}
                onChange={change('leadId')}
                error={Boolean(fieldErrors.leadId)}
                helperText={fieldErrors.leadId}
                fullWidth
              >
                {leads.map((u) => (
                  <MenuItem key={u.id} value={u.id}>
                    {u.fullName}
                  </MenuItem>
                ))}
              </TextField>
            )}
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose} color="inherit">Abbrechen</Button>
          <Button type="submit" variant="contained" disabled={submitting || !form.name.trim()}>
            {project ? 'Speichern' : 'Anlegen'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
