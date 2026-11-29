import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { api, ApiError, encodeCredentials, setAuthToken, setUnauthorizedHandler } from './client';

function mockResponse(status, body) {
  return Promise.resolve({
    ok: status >= 200 && status < 300,
    status,
    text: () => Promise.resolve(body === undefined ? '' : JSON.stringify(body)),
  });
}

describe('API-Client', () => {
  beforeEach(() => {
    globalThis.fetch = vi.fn();
    setAuthToken(null);
    setUnauthorizedHandler(null);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('kodiert Zugangsdaten als Base64 und unterstützt Umlaute', () => {
    expect(encodeCredentials('lea', 'demo1234')).toBe(btoa('lea:demo1234'));
    // "ü" ist in UTF-8 zwei Bytes lang (0xC3 0xBC)
    expect(atob(encodeCredentials('a', 'ü'))).toBe('a:\u00c3\u00bc');
  });

  it('schickt den Authorization-Header mit', async () => {
    setAuthToken('dG9rZW4=');
    fetch.mockReturnValue(mockResponse(200, []));

    await api.listProjects();

    const [url, options] = fetch.mock.calls[0];
    expect(url).toBe('/api/projects?includeArchived=false');
    expect(options.method).toBe('GET');
    expect(options.headers.Authorization).toBe('Basic dG9rZW4=');
  });

  it('sendet JSON im Body mit passendem Content-Type', async () => {
    fetch.mockReturnValue(mockResponse(200, { id: 1, status: 'DONE' }));

    const result = await api.changeTaskStatus(1, 'DONE');

    const [url, options] = fetch.mock.calls[0];
    expect(url).toBe('/api/tasks/1/status');
    expect(options.method).toBe('PATCH');
    expect(options.headers['Content-Type']).toBe('application/json');
    expect(JSON.parse(options.body)).toEqual({ status: 'DONE' });
    expect(result.status).toBe('DONE');
  });

  it('wirft ApiError mit Meldung und Feldfehlern', async () => {
    fetch.mockReturnValue(
      mockResponse(400, { status: 400, message: 'Bitte Eingaben prüfen.', fieldErrors: { name: 'Projektname ist erforderlich' } }),
    );

    const error = await api.createProject({ name: '' }).catch((e) => e);

    expect(error).toBeInstanceOf(ApiError);
    expect(error.status).toBe(400);
    expect(error.message).toBe('Bitte Eingaben prüfen.');
    expect(error.fieldErrors).toEqual({ name: 'Projektname ist erforderlich' });
  });

  it('meldet einen nicht erreichbaren Server verständlich', async () => {
    fetch.mockRejectedValue(new TypeError('Failed to fetch'));

    const error = await api.me().catch((e) => e);

    expect(error.status).toBe(0);
    expect(error.message).toMatch(/nicht erreichbar/);
  });

  it('meldet 401 einer bestehenden Anmeldung an den Handler', async () => {
    const handler = vi.fn();
    setAuthToken('abc');
    setUnauthorizedHandler(handler);
    fetch.mockReturnValue(mockResponse(401, { message: 'Bitte melden Sie sich an.' }));

    await api.listProjects().catch(() => {});

    expect(handler).toHaveBeenCalledOnce();
  });

  it('ruft den Handler beim fehlgeschlagenen Login nicht auf', async () => {
    const handler = vi.fn();
    setUnauthorizedHandler(handler);
    fetch.mockReturnValue(mockResponse(401, { message: 'Anmeldung fehlgeschlagen.' }));

    const error = await api.login('falsch').catch((e) => e);

    expect(error.status).toBe(401);
    expect(handler).not.toHaveBeenCalled();
  });
});
