import { describe, it, expect, vi } from 'vitest';

const GAS_URL = 'https://example.com/exec';
process.env.VITE_GAS_URL = GAS_URL;

function mockFetch(result: unknown, ok = true, status = 200) {
	const fetchMock = vi.fn(async () => ({ ok, status, json: async () => result }));
	vi.stubGlobal('fetch', fetchMock);
	return fetchMock;
}

describe('api (GAS transport)', () => {
	it('POST sends a plain string body, no JSON content-type (GAS has no preflight)', async () => {
		const fetchMock = mockFetch({ ok: true });
		const { apiPost } = await import('./api.js');
		await apiPost({ action: 'login', idToken: 'tok' });
		const [target, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
		expect(target).toBe(GAS_URL);
		expect(init.method).toBe('POST');
		expect(typeof init.body).toBe('string');
		expect(JSON.parse(String(init.body))).toEqual({ action: 'login', idToken: 'tok' });
		expect(init.headers).toBeUndefined();
	});

	it('GET puts action and params in the query string', async () => {
		const fetchMock = mockFetch({ slots: [] });
		const { apiGet } = await import('./api.js');
		await apiGet('availability', { stylistId: 'ana', date: '2025-01-01' });
		const [target] = fetchMock.mock.calls[0] as unknown as [string];
		expect(target).toBe(`${GAS_URL}?action=availability&stylistId=ana&date=2025-01-01`);
	});

	it('throws on a non-ok response', async () => {
		mockFetch({}, false, 500);
		const { apiPost } = await import('./api.js');
		await expect(apiPost({ action: 'login' })).rejects.toThrow('request failed (HTTP 500)');
	});
});
