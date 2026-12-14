<script lang="ts">
	import { onMount } from 'svelte';
	import { apiPost } from '#lib/api.js';
	import { clearToken, getStoredToken, storeToken } from '#lib/auth.js';

	type Status = 'idle' | 'verifying' | 'signedIn' | 'error';
	type LoginResult = { ok: boolean; isAdmin: boolean; name: string };

	let status: Status = $state('idle');
	let user: LoginResult | null = $state(null);
	let error = $state('');

	const clientId: string | undefined = import.meta.env.VITE_GOOGLE_CLIENT_ID;

	function errMsg(e: unknown): string {
		return e instanceof Error ? e.message : String(e);
	}

	async function verify(token: string) {
		status = 'verifying';
		error = '';
		try {
			const res = (await apiPost({ action: 'login', idToken: token })) as LoginResult & {
				error?: string;
			};
			if (res.ok) {
				user = res;
				status = 'signedIn';
			} else {
				clearToken();
				throw new Error(res.error || 'login failed');
			}
		} catch (e) {
			error = errMsg(e);
			status = 'error';
		}
	}

	function signOut() {
		clearToken();
		user = null;
		error = '';
		status = 'idle';
	}

	function onCredential(cred: { credential: string }) {
		storeToken(cred.credential);
		verify(cred.credential);
	}

	onMount(async () => {
		if (!clientId) {
			error = 'VITE_GOOGLE_CLIENT_ID is not set — add it to app/.env';
			status = 'error';
			return;
		}
		try {
			await new Promise<void>((resolve, reject) => {
				if (document.querySelector('script[src*="accounts.google.com/gsi/client"]'))
					return resolve();
				const s = document.createElement('script');
				s.src = 'https://accounts.google.com/gsi/client';
				s.onload = () => resolve();
				s.onerror = () => reject(new Error('could not load Google Sign-In'));
				document.head.appendChild(s);
			});
			const g = (window as any).google;
			g.accounts.id.initialize({ client_id: clientId, callback: onCredential });
			g.accounts.id.renderButton(document.getElementById('gis')!, {
				theme: 'outline',
				size: 'large',
				use_one_tap: false
			});
		} catch (e) {
			error = errMsg(e);
		}
		const token = getStoredToken();
		if (token) verify(token);
	});
</script>

<h1>Staff sign-in</h1>

{#if status === 'signedIn' && user}
	<p>Signed in as <strong>{user.name}</strong> (admin).</p>
	<p>Admin tools coming soon.</p>
	<button type="button" onclick={signOut}>Sign out</button>
{:else if status === 'verifying'}
	<p>Verifying…</p>
{:else if error}
	<p class="error">{error}</p>
{/if}

<div id="gis" class="gis {status === 'idle' || status === 'error' ? '' : 'hidden'}"></div>

<style>
	.gis {
		display: flex;
		justify-content: center;
		margin: 1rem 0;
	}
	.hidden {
		display: none;
	}
	.error {
		color: var(--error);
	}
</style>
