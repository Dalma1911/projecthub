import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { Alert, Snackbar } from '@mui/material';

const NotificationContext = createContext(null);

/**
 * Kurze Rückmeldung nach einer Aktion ("Aufgabe angelegt", "Projekt archiviert").
 * Eine Meldung zur Zeit, sie verschwindet nach wenigen Sekunden von selbst.
 */
export function NotificationProvider({ children }) {
  const [message, setMessage] = useState(null);

  const notify = useCallback((text, severity = 'success') => {
    // key sorgt dafür, dass auch dieselbe Meldung zweimal hintereinander neu erscheint
    setMessage({ text, severity, key: Date.now(), open: true });
  }, []);

  // Beim Schließen bleibt der Text erhalten, damit die Ausblend-Animation nicht leer ist
  const handleClose = (_, reason) => {
    if (reason === 'clickaway') return;
    setMessage((m) => (m ? { ...m, open: false } : m));
  };

  const value = useMemo(() => ({ notify }), [notify]);

  return (
    <NotificationContext.Provider value={value}>
      {children}
      {message && (
        <Snackbar
          key={message.key}
          open={message.open}
          autoHideDuration={3500}
          onClose={handleClose}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        >
          <Alert onClose={handleClose} severity={message.severity} variant="filled" sx={{ width: '100%', boxShadow: 3 }}>
            {message.text}
          </Alert>
        </Snackbar>
      )}
    </NotificationContext.Provider>
  );
}

/** Liefert notify(text, severity). Außerhalb des Providers (z. B. in Tests) passiert nichts. */
export function useNotify() {
  return useContext(NotificationContext)?.notify ?? noop;
}

function noop() {}
