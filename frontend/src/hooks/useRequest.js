import { useCallback, useEffect, useReducer, useRef } from 'react';

export const initialState = { status: 'idle', data: null, error: null };

/**
 * Zustandsmaschine für Ladevorgänge: idle → loading → success | error.
 * Beim Neuladen bleiben die alten Daten sichtbar, damit die Seite nicht flackert.
 */
export function requestReducer(state, action) {
  switch (action.type) {
    case 'start':
      return { ...state, status: 'loading', error: null };
    case 'success':
      return { status: 'success', data: action.data, error: null };
    case 'error':
      return { ...state, status: 'error', error: action.error };
    case 'update':
      // Lokale Änderung ohne neuen Request, z. B. nach einem Statuswechsel
      return { ...state, data: action.updater(state.data) };
    default:
      throw new Error(`Unbekannte Aktion: ${action.type}`);
  }
}

/**
 * Lädt Daten mit einer async-Funktion. Neu geladen wird, wenn sich die Abhängigkeiten ändern
 * oder reload() aufgerufen wird. Antworten veralteter Anfragen werden verworfen.
 */
export default function useRequest(fetcher, deps = []) {
  const [state, dispatch] = useReducer(requestReducer, initialState);
  const requestId = useRef(0);

  // Die Ladefunktion ändert sich nur, wenn sich die übergebenen Abhängigkeiten ändern
  const load = useCallback(fetcher, deps);

  const reload = useCallback(async () => {
    const id = ++requestId.current;
    dispatch({ type: 'start' });
    try {
      const data = await load();
      if (id === requestId.current) dispatch({ type: 'success', data });
    } catch (error) {
      if (id === requestId.current) dispatch({ type: 'error', error });
    }
  }, [load]);

  useEffect(() => {
    reload();
  }, [reload]);

  const update = useCallback((updater) => dispatch({ type: 'update', updater }), []);

  return { ...state, loading: state.status === 'loading', reload, update };
}
