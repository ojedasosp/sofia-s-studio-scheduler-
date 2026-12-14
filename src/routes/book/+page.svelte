<script lang="ts">
	import { onMount } from 'svelte';
	import { apiGet } from '#lib/api.js';
	import { createBooking, type Booking } from '#lib/book.js';

	type Service = { id: string; name: string; durationMin: number; price: number };
	type Stylist = { id: string; name: string };

	const today = new Date().toISOString().slice(0, 10);

	let services: Service[] = $state([]);
	let stylists: Stylist[] = $state([]);
	let serviceId = $state('');
	let stylistId = $state('');
	let date = $state(today);
	let slot = $state('');
	let slots: string[] = $state([]);
	let loadingSlots = $state(false);
	let name = $state('');
	let phone = $state('');
	let busy = $state(false);
	let error = $state('');
	let booking: Booking | null = $state(null);

	function errMsg(e: unknown): string {
		return e instanceof Error ? e.message : String(e);
	}

	function stylistName(id: string): string {
		return stylists.find((s) => s.id === id)?.name ?? id;
	}

	async function loadSlots() {
		if (!stylistId || !date) return;
		loadingSlots = true;
		slot = '';
		error = '';
		try {
			const res = await apiGet<{ stylistId: string; date: string; slots: string[] }>(
				'availability',
				{ stylistId, date }
			);
			slots = res.slots ?? [];
		} catch (e) {
			slots = [];
			error = errMsg(e);
		} finally {
			loadingSlots = false;
		}
	}

	async function confirm() {
		if (!serviceId || !stylistId || !date || !slot || !name) return;
		busy = true;
		error = '';
		try {
			booking = await createBooking({ name, phone, serviceId, stylistId, date, slot });
		} catch (e) {
			error = errMsg(e);
		} finally {
			busy = false;
		}
	}

	onMount(async () => {
		try {
			[services, stylists] = await Promise.all([
				apiGet<Service[]>('services'),
				apiGet<Stylist[]>('stylists')
			]);
			serviceId = services[0]?.id ?? '';
			stylistId = stylists[0]?.id ?? '';
			await loadSlots();
		} catch (e) {
			error = errMsg(e);
		}
	});
</script>

{#if booking}
	<h1>Booking confirmed</h1>
	<p>
		<strong>{booking.service}</strong> with {stylistName(booking.stylistId)}
		on {date} at {slot}
	</p>
	<p>For {name}{phone ? ' — ' + phone : ''}</p>
	<p>Booking id: <code>{booking.bookingId}</code></p>
	<p>To cancel, contact the salon.</p>
{:else}
<div class="title">
    <h1>Agenda de servicios</h1>
	{#if error}
		<p class="error">{error}</p>
	{/if}
</div>
	<div class="selectors">
    <label>
		Servicio
		<select bind:value={serviceId}>
			{#each services as s (s.id)}
				<option value={s.id}>{s.name} ({s.durationMin} min, ${s.price})</option>
			{/each}
		</select>
	</label>

	<label>
		Personal
		<select bind:value={stylistId} onchange={loadSlots}>
			{#each stylists as s (s.id)}
				<option value={s.id}>{s.name}</option>
			{/each}
		</select>
	</label>

	<label>
		Fecha
		<input type="date" bind:value={date} min={today} onchange={loadSlots} />
	</label>
</div>


	{#if loadingSlots}
		<p>Cargando disponibiliad...</p>
	{:else if slots.length}
		<div class="slots">
			{#each slots as t (t)}
				<button type="button" class:active={t === slot} onclick={() => (slot = t)}>{t}</button>
			{/each}
		</div>
	{:else}
		<p>No hay disponibilidad para este dia.</p>
	{/if}
<div class="client-info">
    <label>Nombre <input bind:value={name} /></label>
	<label>Telefono <input bind:value={phone} /></label>
</div>

	<button
		type="button"
		disabled={busy || !serviceId || !stylistId || !date || !slot || !name}
		onclick={confirm}
	>
		{busy ? 'Agendando…' : 'Confirmar Agendamiento'}
	</button>
{/if}

<style>

	label {
		display: flex;
		gap: 0.5rem;
		flex-direction: column;
		margin: 0.75rem 0;
	}

	.slots {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
		margin: 0.75rem 0;
	}
	.slots button {
		padding: 0.4rem 0.7rem;
		border: 1px solid var(--gold-soft);
		border-radius: 0.375rem;
		background: var(--surface);
		color: var(--text);
		cursor: pointer;
	}
	.slots button.active {
		background: var(--gold);
		border-color: var(--gold);
		color: #fff;
	}
	.error {
		color: var(--error);
	}

	@media (min-width: 768px)  { .title { margin: 0; } }
	@media (min-width: 1280px) {
	    .title { margin-top: 20%; }
		.selectors {
            display: flex;
            justify-content: space-evenly;
        }
        .client-info {
            display: flex;
            flex-direction: row;
            gap: 1rem;
        }
	}
</style>
