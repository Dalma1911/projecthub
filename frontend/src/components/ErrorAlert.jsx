import { Alert, Button } from '@mui/material';

/** Zeigt die Fehlermeldung einer API-Anfrage, optional mit "Erneut versuchen". */
export default function ErrorAlert({ error, onRetry, sx }) {
  if (!error) return null;
  return (
    <Alert
      severity="error"
      sx={sx}
      action={
        onRetry ? (
          <Button color="inherit" size="small" onClick={onRetry}>
            Erneut versuchen
          </Button>
        ) : undefined
      }
    >
      {error.message || 'Ein Fehler ist aufgetreten.'}
    </Alert>
  );
}
