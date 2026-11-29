import { useState } from 'react';
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  MenuItem,
  Stack,
  Switch,
  TextField,
  useMediaQuery,
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { api } from '../api/client';
import useSubmit from '../hooks/useSubmit';
import { emptyToNull, ROLE_LABELS, ROLES } from '../utils/format';
import ErrorAlert from './ErrorAlert';

/**
 * Benutzer anlegen oder bearbeiten (US-01). Beim Bearbeiten ist der Benutzername fest,
 * ein leeres Passwortfeld lässt das Passwort unverändert.
 */
export default function UserDialog({ user, isSelf, onClose, onSaved }) {
  const fullScreen = useMediaQuery(useTheme().breakpoints.down('sm'));
  const { submit, submitting, error, fieldErrors } = useSubmit();
  const editing = Boolean(user);
  const [form, setForm] = useState({
    username: user?.username ?? '',
    password: '',
    fullName: user?.fullName ?? '',
    email: user?.email ?? '',
    role: user?.role ?? 'EMPLOYEE',
    active: user?.active ?? true,
  });

  const change = (field) => (event) => setForm((f) => ({ ...f, [field]: event.target.value }));

  const handleSubmit = async (event) => {
    event.preventDefault();
    const saved = await submit(() =>
      editing
        ? api.updateUser(user.id, {
            fullName: form.fullName,
            email: form.email,
            role: form.role,
            active: form.active,
            password: emptyToNull(form.password),
          })
        : api.createUser({
            username: form.username,
            password: form.password,
            fullName: form.fullName,
            email: form.email,
            role: form.role,
          }),
    );
    if (saved) onSaved(saved);
  };

  const showGeneralError = error && Object.keys(fieldErrors).length === 0;

  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="sm" fullScreen={fullScreen} aria-labelledby="user-dialog-title">
      <form onSubmit={handleSubmit} noValidate>
        <DialogTitle id="user-dialog-title">{editing ? 'Benutzer bearbeiten' : 'Benutzer anlegen'}</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            {showGeneralError && <ErrorAlert error={error} />}
            <TextField
              label="Benutzername"
              value={form.username}
              onChange={change('username')}
              error={Boolean(fieldErrors.username)}
              helperText={fieldErrors.username ?? (editing ? 'Der Benutzername kann nicht geändert werden.' : '')}
              disabled={editing}
              required
              autoFocus={!editing}
              autoComplete="off"
              fullWidth
            />
            <TextField
              label="Name"
              value={form.fullName}
              onChange={change('fullName')}
              error={Boolean(fieldErrors.fullName)}
              helperText={fieldErrors.fullName}
              required
              autoFocus={editing}
              fullWidth
            />
            <TextField
              label="E-Mail"
              type="email"
              value={form.email}
              onChange={change('email')}
              error={Boolean(fieldErrors.email)}
              helperText={fieldErrors.email}
              required
              fullWidth
            />
            <TextField
              select
              label="Rolle"
              value={form.role}
              onChange={change('role')}
              error={Boolean(fieldErrors.role)}
              helperText={fieldErrors.role ?? (isSelf ? 'Die eigene Admin-Rolle kann nicht entzogen werden.' : '')}
              disabled={isSelf}
              fullWidth
            >
              {ROLES.map((r) => (
                <MenuItem key={r} value={r}>
                  {ROLE_LABELS[r]}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              label={editing ? 'Neues Passwort (optional)' : 'Passwort'}
              type="password"
              value={form.password}
              onChange={change('password')}
              error={Boolean(fieldErrors.password)}
              helperText={fieldErrors.password ?? 'Mindestens 8 Zeichen'}
              required={!editing}
              autoComplete="new-password"
              fullWidth
            />
            {editing && (
              <FormControlLabel
                control={
                  <Switch
                    checked={form.active}
                    onChange={(e) => setForm((f) => ({ ...f, active: e.target.checked }))}
                    disabled={isSelf}
                  />
                }
                label={form.active ? 'Konto aktiv' : 'Konto deaktiviert (Anmeldung nicht möglich)'}
              />
            )}
            {fieldErrors.active && <ErrorAlert error={{ message: fieldErrors.active }} />}
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose} color="inherit">Abbrechen</Button>
          <Button type="submit" variant="contained" disabled={submitting}>
            {editing ? 'Speichern' : 'Anlegen'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
