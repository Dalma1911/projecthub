import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import ProgressBar from './ProgressBar';
import StatusChip from './StatusChip';
import ErrorAlert from './ErrorAlert';

describe('ProgressBar', () => {
  it('zeigt Text und Wert des Fortschritts', () => {
    render(<ProgressBar progress={{ total: 5, done: 2, percent: 40 }} />);

    expect(screen.getByText('2 von 5 Aufgaben erledigt')).toBeInTheDocument();
    expect(screen.getByText('40 %')).toBeInTheDocument();
    const bar = screen.getByRole('progressbar');
    expect(bar).toHaveAttribute('aria-valuenow', '40');
    expect(bar).toHaveAccessibleName('Fortschritt: 2 von 5 erledigt (40 %)');
  });

  it('zeigt "Noch keine Aufgaben" bei leerem Projekt', () => {
    render(<ProgressBar progress={{ total: 0, done: 0, percent: 0 }} />);

    expect(screen.getByText('Noch keine Aufgaben')).toBeInTheDocument();
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '0');
  });
});

describe('StatusChip', () => {
  it('übersetzt Aufgaben- und Projektstatus', () => {
    render(
      <>
        <StatusChip status="IN_PROGRESS" />
        <StatusChip status="ARCHIVED" />
      </>,
    );
    expect(screen.getByText('In Bearbeitung')).toBeInTheDocument();
    expect(screen.getByText('Archiviert')).toBeInTheDocument();
  });
});

describe('ErrorAlert', () => {
  it('zeigt nichts ohne Fehler', () => {
    const { container } = render(<ErrorAlert error={null} />);
    expect(container).toBeEmptyDOMElement();
  });

  it('zeigt die Fehlermeldung', () => {
    render(<ErrorAlert error={{ message: 'Kein Zugriff auf dieses Projekt.' }} />);
    expect(screen.getByRole('alert')).toHaveTextContent('Kein Zugriff auf dieses Projekt.');
  });
});
