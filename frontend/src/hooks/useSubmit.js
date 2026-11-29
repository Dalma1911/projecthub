import { useCallback, useState } from 'react';

/**
 * Hilfe für Formulare: merkt sich "wird gesendet", die allgemeine Fehlermeldung
 * und die Feldfehler aus der API-Antwort.
 */
export default function useSubmit() {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});

  const submit = useCallback(async (action) => {
    setSubmitting(true);
    setError(null);
    setFieldErrors({});
    try {
      return await action();
    } catch (e) {
      setError(e);
      setFieldErrors(e.fieldErrors ?? {});
      return undefined;
    } finally {
      setSubmitting(false);
    }
  }, []);

  const reset = useCallback(() => {
    setError(null);
    setFieldErrors({});
  }, []);

  return { submit, submitting, error, fieldErrors, reset };
}
