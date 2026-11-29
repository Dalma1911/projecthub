// Formatierung und Beschriftungen für die deutsche Oberfläche

const dateFormatter = new Intl.DateTimeFormat('de-DE', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
});

/**
 * Wandelt ein ISO-Datum ("2026-11-20") in ein lokales Date um.
 * new Date("2026-11-20") würde als UTC gelesen und könnte je nach Zeitzone auf den Vortag fallen.
 */
export function parseIsoDate(value) {
  if (!value) return null;
  const [year, month, day] = value.split('-').map(Number);
  return new Date(year, month - 1, day);
}

/** "2026-11-20" → "20.11.2026", leere Werte → "–" */
export function formatDate(value) {
  const date = parseIsoDate(value);
  return date ? dateFormatter.format(date) : '–';
}

/** Zeitraum eines Projekts, z. B. "01.10.2026 – 31.12.2026" */
export function formatPeriod(start, end) {
  if (!start && !end) return 'kein Zeitraum festgelegt';
  return `${formatDate(start)} – ${formatDate(end)}`;
}

/** Überfällig = Fälligkeit liegt vor heute und die Aufgabe ist nicht erledigt. */
export function isOverdue(dueDate, status, today = new Date()) {
  if (!dueDate || status === 'DONE') return false;
  const startOfToday = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  return parseIsoDate(dueDate) < startOfToday;
}

/** Leere Formularfelder als null an die API schicken */
export function emptyToNull(value) {
  if (value === undefined || value === null) return null;
  if (typeof value === 'string' && value.trim() === '') return null;
  return value;
}

export const TASK_STATUS = ['OPEN', 'IN_PROGRESS', 'DONE'];

export const TASK_STATUS_LABELS = {
  OPEN: 'Offen',
  IN_PROGRESS: 'In Bearbeitung',
  DONE: 'Erledigt',
};

export const PROJECT_STATUS_LABELS = {
  ACTIVE: 'Aktiv',
  ARCHIVED: 'Archiviert',
};

export const ROLES = ['ADMIN', 'PROJECT_LEAD', 'EMPLOYEE'];

export const ROLE_LABELS = {
  ADMIN: 'Administration',
  PROJECT_LEAD: 'Projektleitung',
  EMPLOYEE: 'Mitarbeiter:in',
};

/** Fortschritt als Text, z. B. "2 von 5 erledigt (40 %)" */
export function progressText(progress) {
  if (!progress || progress.total === 0) return 'Noch keine Aufgaben';
  return `${progress.done} von ${progress.total} erledigt (${progress.percent} %)`;
}

/** Initialen für Avatare, z. B. "Lea Lehmann" → "LL", "admin" → "A" */
export function initials(name) {
  if (!name || !name.trim()) return '?';
  const parts = name.trim().split(/\s+/);
  const first = parts[0][0];
  const last = parts.length > 1 ? parts[parts.length - 1][0] : '';
  return (first + last).toUpperCase();
}

// Ruhige Farben für Avatare, gut lesbar mit weißer Schrift
const AVATAR_COLORS = ['#4f46e5', '#0d9488', '#d97706', '#db2777', '#0284c7', '#7c3aed', '#059669', '#ea580c'];

/** Feste Farbe pro Name: dieselbe Person hat überall dieselbe Farbe */
export function avatarColor(name) {
  const text = name ?? '';
  let hash = 0;
  for (let i = 0; i < text.length; i += 1) {
    hash = (hash * 31 + text.charCodeAt(i)) >>> 0;
  }
  return AVATAR_COLORS[hash % AVATAR_COLORS.length];
}

/** Einfache Suche ohne Groß-/Kleinschreibung über mehrere Textfelder */
export function matchesSearch(query, ...fields) {
  const needle = (query ?? '').trim().toLowerCase();
  if (!needle) return true;
  return fields.some((field) => (field ?? '').toString().toLowerCase().includes(needle));
}

/** Kennzahlen für die Projektübersicht aus den bereits geladenen Projekten */
export function projectStats(projects, today = new Date()) {
  const active = (projects ?? []).filter((p) => p.status === 'ACTIVE');
  const total = active.reduce((sum, p) => sum + (p.progress?.total ?? 0), 0);
  const done = active.reduce((sum, p) => sum + (p.progress?.done ?? 0), 0);
  return {
    activeProjects: active.length,
    openTasks: total - done,
    percent: total === 0 ? 0 : Math.round((done * 100) / total),
    overdueProjects: active.filter((p) => isProjectOverdue(p, today)).length,
  };
}

/** Projekt überfällig = aktiv, geplantes Ende vorbei und noch nicht alle Aufgaben erledigt */
export function isProjectOverdue(project, today = new Date()) {
  if (!project || project.status !== 'ACTIVE') return false;
  const complete = project.progress?.total > 0 && project.progress.done === project.progress.total;
  return isOverdue(project.dueDate, complete ? 'DONE' : 'OPEN', today);
}
