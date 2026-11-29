import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { AuthProvider } from '../auth/AuthContext';
import RequireAuth from '../auth/RequireAuth';
import LoginPage from './LoginPage';

function renderApp(startUrl = '/login') {
  return render(
    <MemoryRouter initialEntries={[startUrl]}>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route
            path="/projects"
            element={
              <RequireAuth>
                <p>Projektseite</p>
              </RequireAuth>
            }
          />
        </Routes>
      </AuthProvider>
    </MemoryRouter>,
  );
}

function jsonResponse(status, body) {
  return Promise.resolve({ ok: status < 300, status, text: () => Promise.resolve(JSON.stringify(body)) });
}

describe('Anmeldung (US-07)', () => {
  beforeEach(() => {
    sessionStorage.clear();
    globalThis.fetch = vi.fn();
  });

  it('leitet ohne Anmeldung von geschützten Seiten zum Login um', () => {
    renderApp('/projects');
    expect(screen.getByRole('button', { name: 'Anmelden' })).toBeInTheDocument();
    expect(screen.queryByText('Projektseite')).not.toBeInTheDocument();
  });

  it('zeigt die Fehlermeldung bei falschen Zugangsdaten', async () => {
    fetch.mockReturnValue(jsonResponse(401, { message: 'Anmeldung fehlgeschlagen.' }));
    renderApp();

    await userEvent.type(screen.getByLabelText(/Benutzername/), 'lea');
    await userEvent.type(screen.getByLabelText(/Passwort/, { selector: 'input' }), 'falsch');
    await userEvent.click(screen.getByRole('button', { name: 'Anmelden' }));

    expect(await screen.findByText('Anmeldung fehlgeschlagen.')).toBeInTheDocument();
    expect(sessionStorage.getItem('projecthub.auth')).toBeNull();
  });

  it('meldet bei richtigen Daten an und öffnet die Projektseite', async () => {
    fetch.mockReturnValue(
      jsonResponse(200, { id: 2, username: 'lea', fullName: 'Lea Lehmann', role: 'PROJECT_LEAD', active: true }),
    );
    renderApp();

    await userEvent.type(screen.getByLabelText(/Benutzername/), 'lea');
    await userEvent.type(screen.getByLabelText(/Passwort/, { selector: 'input' }), 'demo1234');
    await userEvent.click(screen.getByRole('button', { name: 'Anmelden' }));

    expect(await screen.findByText('Projektseite')).toBeInTheDocument();
    expect(fetch.mock.calls[0][1].headers.Authorization).toBe(`Basic ${btoa('lea:demo1234')}`);
    expect(JSON.parse(sessionStorage.getItem('projecthub.auth')).user.username).toBe('lea');
  });
});

describe('Komfortfunktionen der Anmeldung', () => {
  beforeEach(() => {
    sessionStorage.clear();
    globalThis.fetch = vi.fn();
  });

  it('füllt das Formular per Klick auf einen Demo-Zugang aus', async () => {
    renderApp();

    await userEvent.click(screen.getByRole('button', { name: /Demo-Zugang sara/ }));

    expect(screen.getByLabelText(/Benutzername/)).toHaveValue('sara');
    expect(screen.getByLabelText(/Passwort/, { selector: 'input' })).toHaveValue('demo1234');
    expect(screen.getByRole('button', { name: 'Anmelden' })).toBeEnabled();
  });

  it('kann das Passwort sichtbar machen und wieder verbergen', async () => {
    renderApp();
    const input = screen.getByLabelText(/Passwort/, { selector: 'input' });
    expect(input).toHaveAttribute('type', 'password');

    await userEvent.click(screen.getByRole('button', { name: 'Passwort anzeigen' }));
    expect(input).toHaveAttribute('type', 'text');

    await userEvent.click(screen.getByRole('button', { name: 'Passwort verbergen' }));
    expect(input).toHaveAttribute('type', 'password');
  });
});
