import { useState } from 'react';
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
import useSubmit from '../hooks/useSubmit';
import { emptyToNull, TASK_STATUS, TASK_STATUS_LABELS } from '../utils/format';
import ErrorAlert from './ErrorAlert';

/**
 * Aufgabe anlegen oder bearbeiten (US-04). Zur Auswahl stehen nur Projektmitglieder,
 * weil die zuständige Person Mitglied sein muss (der Server prüft das zusätzlich).
 */
export default function TaskDialog({ project, task, onClose, onSaved }) {
  const fullScreen = useMediaQuery(useTheme().breakpoints.down('sm'));
  const { submit, submitting, error, fieldErrors } = useSubmit();
  const [form, setForm] = useState({
    title: task?.title ?? '',
    description: task?.description ?? '',
    dueDate: task?.dueDate ?? '',
    assigneeId: task?.assignee?.id ?? '',
    status: task?.status ?? 'OPEN',
  });

  const change = (field) => (event) => setForm((f) => ({ ...f, [field]: event.target.value }));

  const handleSubmit = async (event) => {
    event.preventDefault();
    const payload = {
      title: form.title,
      description: emptyToNull(form.description),
      dueDate: emptyToNull(form.dueDate),
      assigneeId: emptyToNull(form.assigneeId),
      status: form.status,
    };
    const saved = await submit(() =>
      task ? api.updateTask(task.id, payload) : api.createTask(project.id, payload),
    );
    if (saved) onSaved(saved);
  };

  const showGeneralError = error && Object.keys(fieldErrors).length === 0;

  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="sm" fullScreen={fullScreen} aria-labelledby="task-dialog-title">
      <form onSubmit={handleSubmit} noValidate>
        <DialogTitle id="task-dialog-title">{task ? 'Aufgabe bearbeiten' : 'Neue Aufgabe'}</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            {showGeneralError && <ErrorAlert error={error} />}
            <TextField
              label="Titel"
              value={form.title}
              onChange={change('title')}
              error={Boolean(fieldErrors.title)}
              helperText={fieldErrors.title}
              required
              autoFocus
              fullWidth
              slotProps={{ htmlInput: { maxLength: 200 } }}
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
                select
                label="Zuständig"
                value={form.assigneeId}
                onChange={change('assigneeId')}
                error={Boolean(fieldErrors.assigneeId)}
                helperText={fieldErrors.assigneeId}
                fullWidth
              >
                <MenuItem value="">
                  <em>Niemand</em>
                </MenuItem>
                {project.members.map((m) => (
                  <MenuItem key={m.id} value={m.id}>
                    {m.fullName}
                  </MenuItem>
                ))}
              </TextField>
              <TextField
                label="Fällig am"
                type="date"
                value={form.dueDate}
                onChange={change('dueDate')}
                error={Boolean(fieldErrors.dueDate)}
                helperText={fieldErrors.dueDate}
                fullWidth
                slotProps={{ inputLabel: { shrink: true } }}
              />
            </Stack>
            <TextField select label="Status" value={form.status} onChange={change('status')} fullWidth>
              {TASK_STATUS.map((s) => (
                <MenuItem key={s} value={s}>
                  {TASK_STATUS_LABELS[s]}
                </MenuItem>
              ))}
            </TextField>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose} color="inherit">Abbrechen</Button>
          <Button type="submit" variant="contained" disabled={submitting || !form.title.trim()}>
            {task ? 'Speichern' : 'Anlegen'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
