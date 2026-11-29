import { describe, expect, it } from 'vitest';
import {
  avatarColor,
  emptyToNull,
  formatDate,
  formatPeriod,
  initials,
  isOverdue,
  isProjectOverdue,
  matchesSearch,
  parseIsoDate,
  progressText,
  projectStats,
} from './format';

describe('formatDate', () => {
  it('formatiert ISO-Datum deutsch', () => {
    expect(formatDate('2026-11-20')).toBe('20.11.2026');
  });

  it('liefert einen Strich für leere Werte', () => {
    expect(formatDate(null)).toBe('–');
    expect(formatDate('')).toBe('–');
  });

  it('verschiebt das Datum nicht durch die Zeitzone', () => {
    const date = parseIsoDate('2026-01-01');
    expect(date.getDate()).toBe(1);
    expect(date.getMonth()).toBe(0);
  });
});

describe('formatPeriod', () => {
  it('zeigt Start und Ende', () => {
    expect(formatPeriod('2026-10-01', '2026-12-31')).toBe('01.10.2026 – 31.12.2026');
  });

  it('erklärt fehlenden Zeitraum', () => {
    expect(formatPeriod(null, null)).toBe('kein Zeitraum festgelegt');
  });
});

describe('isOverdue', () => {
  const today = new Date(2026, 10, 20); // 20.11.2026

  it('ist überfällig, wenn die Fälligkeit vor heute liegt', () => {
    expect(isOverdue('2026-11-19', 'OPEN', today)).toBe(true);
  });

  it('ist am Fälligkeitstag selbst noch nicht überfällig', () => {
    expect(isOverdue('2026-11-20', 'IN_PROGRESS', today)).toBe(false);
  });

  it('erledigte Aufgaben sind nie überfällig', () => {
    expect(isOverdue('2026-01-01', 'DONE', today)).toBe(false);
  });

  it('ohne Fälligkeit nicht überfällig', () => {
    expect(isOverdue(null, 'OPEN', today)).toBe(false);
  });
});

describe('emptyToNull', () => {
  it('wandelt leere Texte in null um', () => {
    expect(emptyToNull('')).toBeNull();
    expect(emptyToNull('   ')).toBeNull();
    expect(emptyToNull(undefined)).toBeNull();
  });

  it('lässt echte Werte unverändert', () => {
    expect(emptyToNull('Text')).toBe('Text');
    expect(emptyToNull(0)).toBe(0);
    expect(emptyToNull(5)).toBe(5);
  });
});

describe('progressText', () => {
  it('meldet fehlende Aufgaben', () => {
    expect(progressText({ total: 0, done: 0, percent: 0 })).toBe('Noch keine Aufgaben');
    expect(progressText(null)).toBe('Noch keine Aufgaben');
  });

  it('beschreibt den Fortschritt', () => {
    expect(progressText({ total: 5, done: 2, percent: 40 })).toBe('2 von 5 erledigt (40 %)');
  });
});

describe('initials und avatarColor', () => {
  it('bildet Initialen aus Vor- und Nachname', () => {
    expect(initials('Lea Lehmann')).toBe('LL');
    expect(initials('Anna Maria Admin')).toBe('AA');
    expect(initials('admin')).toBe('A');
    expect(initials('  ')).toBe('?');
  });

  it('liefert für denselben Namen immer dieselbe Farbe', () => {
    expect(avatarColor('Sara Schulz')).toBe(avatarColor('Sara Schulz'));
    expect(avatarColor('Sara Schulz')).toMatch(/^#[0-9a-f]{6}$/);
  });
});

describe('matchesSearch', () => {
  it('findet Treffer ohne Rücksicht auf Groß-/Kleinschreibung in allen Feldern', () => {
    expect(matchesSearch('portal', 'Kundenportal Stadtwerke', null)).toBe(true);
    expect(matchesSearch('LEHMANN', 'ERP', 'Lea Lehmann')).toBe(true);
    expect(matchesSearch('xyz', 'ERP', undefined)).toBe(false);
  });

  it('lässt bei leerer Suche alles durch', () => {
    expect(matchesSearch('   ', 'egal')).toBe(true);
  });
});

describe('Kennzahlen der Projektübersicht', () => {
  const today = new Date(2026, 10, 20);
  const projects = [
    { status: 'ACTIVE', dueDate: '2026-12-31', progress: { total: 5, done: 2 } },
    { status: 'ACTIVE', dueDate: '2026-11-01', progress: { total: 3, done: 0 } },
    { status: 'ACTIVE', dueDate: '2026-11-01', progress: { total: 2, done: 2 } },
    { status: 'ARCHIVED', dueDate: '2026-01-01', progress: { total: 4, done: 1 } },
  ];

  it('zählt nur aktive Projekte und berechnet den Anteil erledigter Aufgaben', () => {
    expect(projectStats(projects, today)).toEqual({
      activeProjects: 3,
      openTasks: 6,
      percent: 40,
      overdueProjects: 1,
    });
  });

  it('liefert 0 % ohne Projekte', () => {
    expect(projectStats([], today).percent).toBe(0);
    expect(projectStats(null, today).activeProjects).toBe(0);
  });

  it('markiert nur aktive, unfertige Projekte mit vergangenem Ende als überfällig', () => {
    expect(isProjectOverdue(projects[0], today)).toBe(false); // Ende in der Zukunft
    expect(isProjectOverdue(projects[1], today)).toBe(true);
    expect(isProjectOverdue(projects[2], today)).toBe(false); // alles erledigt
    expect(isProjectOverdue(projects[3], today)).toBe(false); // archiviert
  });
});
