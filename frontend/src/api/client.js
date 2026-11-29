// Schlanker fetch-Wrapper für die REST-API. Eine Funktion pro Endpunkt.

/** Fehler der API mit HTTP-Status, Meldung und optionalen Feldfehlern */
export class ApiError extends Error {
  constructor(status, message, fieldErrors = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

let authToken = null;
let unauthorizedHandler = null;

/** Zugangsdaten für alle folgenden Anfragen setzen (null = abgemeldet) */
export function setAuthToken(token) {
  authToken = token;
}

/** Wird aufgerufen, wenn der Server eine laufende Anmeldung mit 401 ablehnt (z. B. Konto deaktiviert) */
export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = handler;
}

/**
 * Baut den Wert für "Authorization: Basic ...".
 * btoa allein kann keine Umlaute, deshalb zuerst als UTF-8 kodieren.
 */
export function encodeCredentials(username, password) {
  const bytes = new TextEncoder().encode(`${username}:${password}`);
  let binary = '';
  bytes.forEach((b) => {
    binary += String.fromCharCode(b);
  });
  return btoa(binary);
}

async function request(method, path, { body, token = authToken } = {}) {
  const headers = { Accept: 'application/json' };
  if (token) headers.Authorization = `Basic ${token}`;
  if (body !== undefined) headers['Content-Type'] = 'application/json';

  let response;
  try {
    response = await fetch(`/api${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(0, 'Der Server ist nicht erreichbar. Bitte später erneut versuchen.');
  }

  const text = await response.text();
  let data = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = null;
    }
  }

  if (!response.ok) {
    // 401 bei einer bestehenden Anmeldung: Sitzung im Frontend beenden
    if (response.status === 401 && token && token === authToken && unauthorizedHandler) {
      unauthorizedHandler();
    }
    throw new ApiError(
      response.status,
      data?.message ?? `Unerwarteter Fehler (${response.status}).`,
      data?.fieldErrors ?? {},
    );
  }
  return data;
}

export const api = {
  // Anmeldung: prüft die Zugangsdaten, bevor sie gespeichert werden
  login: (token) => request('GET', '/auth/me', { token }),
  me: () => request('GET', '/auth/me'),

  // Benutzer
  listActiveUsers: () => request('GET', '/users'),
  adminListUsers: () => request('GET', '/admin/users'),
  createUser: (data) => request('POST', '/admin/users', { body: data }),
  updateUser: (id, data) => request('PUT', `/admin/users/${id}`, { body: data }),

  // Projekte
  listProjects: (includeArchived = false) => request('GET', `/projects?includeArchived=${includeArchived}`),
  getProject: (id) => request('GET', `/projects/${id}`),
  createProject: (data) => request('POST', '/projects', { body: data }),
  updateProject: (id, data) => request('PUT', `/projects/${id}`, { body: data }),
  archiveProject: (id) => request('POST', `/projects/${id}/archive`),
  restoreProject: (id) => request('POST', `/projects/${id}/restore`),
  setMembers: (id, userIds) => request('PUT', `/projects/${id}/members`, { body: { userIds } }),

  // Aufgaben
  listTasks: (projectId) => request('GET', `/projects/${projectId}/tasks`),
  createTask: (projectId, data) => request('POST', `/projects/${projectId}/tasks`, { body: data }),
  updateTask: (id, data) => request('PUT', `/tasks/${id}`, { body: data }),
  changeTaskStatus: (id, status) => request('PATCH', `/tasks/${id}/status`, { body: { status } }),
};
