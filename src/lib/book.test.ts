import { describe, it, expect, vi } from 'vitest';

process.env.VITE_GAS_URL = 'https://example.com/exec';

const calls: [string, RequestInit | undefined][] = [];
vi.stubGlobal(
	'fetch',
	vi.fn(async (url: string, init?: RequestInit) => {
		calls.push([url, init]);
		const body = JSON.parse(String(init?.body));
		if (body.action === 'clients')
			return { ok: true, status: 200, json: async () => ({ clientId: 'c1' }) };
		if (body.action === 'book')
			return {
				ok: true,
				status: 200,
				json: async () => ({
					bookingId: 'b1',
					start: 's',
					end: 'e',
					service: 'Haircut',
					stylistId: 'ana'
				})
			};
		return { ok: false, status: 500, json: async () => ({}) };
	})
);

describe('createBooking', () => {
	it('upserts the client, then books with a salon-local start', async () => {
		const { createBooking } = await import('./book.js');
		const booking = await createBooking({
			name: 'Ana',
			phone: '555-0100',
			serviceId: 's1',
			stylistId: 'ana',
			date: '2025-01-01',
			slot: '10:00'
		});
		expect(booking.bookingId).toBe('b1');
		const [clientCall, bookCall] = calls;
		expect(JSON.parse(String((clientCall[1] as RequestInit).body))).toEqual({
			action: 'clients',
			name: 'Ana',
			phone: '555-0100'
		});
		expect(JSON.parse(String((bookCall[1] as RequestInit).body))).toEqual({
			action: 'book',
			clientId: 'c1',
			serviceId: 's1',
			stylistId: 'ana',
			start: '2025-01-01T10:00'
		});
	});
});
