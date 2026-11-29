import { describe, expect, it } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import useRequest, { initialState, requestReducer } from './useRequest';

describe('requestReducer', () => {
  it('wechselt beim Start auf loading und behält alte Daten', () => {
    const state = requestReducer({ status: 'success', data: [1], error: null }, { type: 'start' });
    expect(state).toEqual({ status: 'loading', data: [1], error: null });
  });

  it('speichert Daten bei Erfolg', () => {
    const state = requestReducer(initialState, { type: 'success', data: ['a'] });
    expect(state).toEqual({ status: 'success', data: ['a'], error: null });
  });

  it('speichert den Fehler', () => {
    const error = new Error('kaputt');
    const state = requestReducer({ ...initialState, status: 'loading' }, { type: 'error', error });
    expect(state.status).toBe('error');
    expect(state.error).toBe(error);
  });

  it('aktualisiert Daten lokal', () => {
    const state = requestReducer(
      { status: 'success', data: [1, 2], error: null },
      { type: 'update', updater: (d) => d.map((x) => x * 10) },
    );
    expect(state.data).toEqual([10, 20]);
  });

  it('wirft bei unbekannter Aktion', () => {
    expect(() => requestReducer(initialState, { type: 'quatsch' })).toThrow();
  });
});

describe('useRequest', () => {
  it('lädt Daten und meldet Erfolg', async () => {
    const { result } = renderHook(() => useRequest(() => Promise.resolve('daten'), []));
    await waitFor(() => expect(result.current.status).toBe('success'));
    expect(result.current.data).toBe('daten');
  });

  it('meldet Fehler der Ladefunktion', async () => {
    const { result } = renderHook(() => useRequest(() => Promise.reject(new Error('weg')), []));
    await waitFor(() => expect(result.current.status).toBe('error'));
    expect(result.current.error.message).toBe('weg');
  });
});
