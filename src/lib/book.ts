import { apiPost } from '#lib/api.js';

export type Booking = {
	bookingId: string;
	start: string;
	end: string;
	service: string;
	stylistId: string;
};

export async function createBooking(opts: {
	name: string;
	phone: string;
	serviceId: string;
	stylistId: string;
	date: string;
	slot: string;
}): Promise<Booking> {
	const client = await apiPost<{ clientId: string }>({
		action: 'clients',
		name: opts.name,
		phone: opts.phone
	});
	return apiPost<Booking>({
		action: 'book',
		clientId: client.clientId,
		serviceId: opts.serviceId,
		stylistId: opts.stylistId,
		start: opts.date + 'T' + opts.slot
	});
}
