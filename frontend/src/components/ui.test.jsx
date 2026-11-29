import { describe, expect, it, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { NotificationProvider, useNotify } from '../notifications/NotificationContext';
import ErrorBoundary from './ErrorBoundary';
import ProjectCard from './ProjectCard';
import SearchField from './SearchField';
import TaskTable from './TaskTable';

const tasks = [
  { id: 1, title: 'Login bauen', status: 'DONE', dueDate: null, assignee: { id: 4, fullName: 'Max Müller' } },
  { id: 2, title: 'Tests schreiben', status: 'OPEN', dueDate: '2020-01-01', assignee: null },
];

describe('TaskTable', () => {
  it('öffnet eine Aufgabe per Klick auf den Titel und meldet Statuswechsel', async () => {
    const onOpen = vi.fn();
    const onStatusChange = vi.fn();
    render(<TaskTable tasks={tasks} readOnly={false} onOpen={onOpen} onStatusChange={onStatusChange} />);

    await userEvent.click(screen.getByRole('button', { name: 'Tests schreiben' }));
    expect(onOpen).toHaveBeenCalledWith(tasks[1]);

    await userEvent.click(screen.getByRole('combobox', { name: 'Status von „Tests schreiben“' }));
    await userEvent.click(within(screen.getByRole('listbox')).getByText('Erledigt'));
    expect(onStatusChange).toHaveBeenCalledWith(tasks[1], 'DONE');
  });

  it('markiert überfällige Aufgaben und zeigt fehlende Zuständigkeit', () => {
    render(<TaskTable tasks={tasks} readOnly={false} onOpen={vi.fn()} onStatusChange={vi.fn()} />);

    // Erledigte Aufgaben sind nie überfällig, offene mit vergangenem Datum schon
    expect(screen.getAllByText(/überfällig/)).not.toHaveLength(0);
    expect(screen.getAllByText('Niemand').length).toBeGreaterThan(0);
  });

  it('sperrt Status und Bearbeiten bei archivierten Projekten', () => {
    render(<TaskTable tasks={tasks} readOnly onOpen={undefined} onStatusChange={vi.fn()} />);

    expect(screen.queryByRole('button', { name: 'Tests schreiben' })).not.toBeInTheDocument();
    expect(screen.getByRole('combobox', { name: 'Status von „Tests schreiben“' })).toHaveAttribute(
      'aria-disabled',
      'true',
    );
    expect(screen.getByRole('button', { name: 'Aufgabe „Tests schreiben“ bearbeiten' })).toBeDisabled();
  });
});

describe('ProjectCard', () => {
  const project = {
    id: 7,
    name: 'ERP-Migration',
    description: null,
    status: 'ACTIVE',
    dueDate: '2020-01-01',
    lead: { id: 3, fullName: 'Tom Becker' },
    memberCount: 3,
    progress: { total: 3, done: 1, percent: 33 },
  };

  it('verlinkt auf die Detailseite und zeigt Leitung, Fortschritt und Überfälligkeit', () => {
    render(
      <MemoryRouter>
        <ProjectCard project={project} />
      </MemoryRouter>,
    );

    expect(screen.getByRole('link')).toHaveAttribute('href', '/projects/7');
    expect(screen.getByText('Tom Becker')).toBeInTheDocument();
    expect(screen.getByText('Keine Beschreibung')).toBeInTheDocument();
    expect(screen.getByText('Überfällig')).toBeInTheDocument();
    expect(screen.getByText('33 %')).toBeInTheDocument();
  });
});

describe('SearchField', () => {
  it('leert die Suche über den Button', async () => {
    const onChange = vi.fn();
    render(<SearchField value="portal" onChange={onChange} label="Projekte durchsuchen" />);

    await userEvent.click(screen.getByRole('button', { name: 'Suche leeren' }));
    expect(onChange).toHaveBeenCalledWith('');
  });
});

describe('Benachrichtigungen', () => {
  function SaveButton() {
    const notify = useNotify();
    return <button onClick={() => notify('Aufgabe wurde angelegt.')}>Speichern</button>;
  }

  it('zeigt nach einer Aktion eine kurze Rückmeldung', async () => {
    render(
      <NotificationProvider>
        <SaveButton />
      </NotificationProvider>,
    );

    await userEvent.click(screen.getByRole('button', { name: 'Speichern' }));
    expect(await screen.findByText('Aufgabe wurde angelegt.')).toBeInTheDocument();
  });

  it('funktioniert ohne Provider, ohne abzustürzen', async () => {
    render(<SaveButton />);
    await userEvent.click(screen.getByRole('button', { name: 'Speichern' }));
    expect(screen.queryByText('Aufgabe wurde angelegt.')).not.toBeInTheDocument();
  });
});

describe('ErrorBoundary', () => {
  it('zeigt bei einem Renderfehler einen Hinweis statt einer leeren Seite', () => {
    function Broken() {
      throw new Error('kaputt');
    }
    // Erwartete Fehlerausgaben von React in diesem Test unterdrücken
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    render(
      <ErrorBoundary>
        <Broken />
      </ErrorBoundary>,
    );
    spy.mockRestore();

    expect(screen.getByRole('alert')).toHaveTextContent('Etwas ist schiefgelaufen');
    expect(screen.getByRole('button', { name: 'Seite neu laden' })).toBeInTheDocument();
  });
});
