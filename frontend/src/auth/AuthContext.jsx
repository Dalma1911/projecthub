import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api, encodeCredentials, setAuthToken, setUnauthorizedHandler } from '../api/client';

const STORAGE_KEY = 'projecthub.auth';
const AuthContext = createContext(null);

/**
 * Liest eine gespeicherte Anmeldung aus dem sessionStorage.
 * sessionStorage statt localStorage: Die Daten verschwinden, wenn der Tab geschlossen wird.
 */
function loadStored() {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const stored = JSON.parse(raw);
    setAuthToken(stored.token);
    return stored;
  } catch {
    return null;
  }
}

/** Stellt den angemeldeten Benutzer und login/logout für die ganze App bereit (useContext). */
export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(loadStored);

  const logout = useCallback(() => {
    sessionStorage.removeItem(STORAGE_KEY);
    setAuthToken(null);
    setAuth(null);
  }, []);

  const login = useCallback(async (username, password) => {
    const token = encodeCredentials(username.trim(), password);
    // Wirft ApiError 401, wenn die Daten falsch sind oder das Konto deaktiviert ist
    const user = await api.login(token);
    const next = { token, user };
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    setAuthToken(token);
    setAuth(next);
    return user;
  }, []);

  // Lehnt der Server eine bestehende Anmeldung ab, wird lokal abgemeldet
  useEffect(() => {
    setUnauthorizedHandler(logout);
    return () => setUnauthorizedHandler(null);
  }, [logout]);

  const value = useMemo(
    () => ({
      user: auth?.user ?? null,
      login,
      logout,
      hasRole: (...roles) => Boolean(auth?.user && roles.includes(auth.user.role)),
    }),
    [auth, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

/** Zugriff auf den Anmeldezustand in beliebigen Komponenten */
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth muss innerhalb von <AuthProvider> verwendet werden');
  return context;
}
