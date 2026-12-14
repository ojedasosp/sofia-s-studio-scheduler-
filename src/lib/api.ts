// GAS web app transport.
// POST sends a plain string body WITHOUT a Content-Type header:
// application/json would trigger an OPTIONS preflight, which GAS doesn't support.

export type ApiResult = Record<string, unknown>;

async function parse<T>(res: Response): Promise<T> {
	const data = (await res.json().catch(() => null)) as T | null;
	if (!res.ok || !data) throw new Error(`request failed (HTTP ${res.status})`);
	return data;
}

export async function apiGet<T = ApiResult>(
	action: string,
	params: Record<string, string | number | undefined> = {}
): Promise<T> {
	const url = new URL(import.meta.env.VITE_GAS_URL);
	url.searchParams.set('action', action);
	for (const [k, v] of Object.entries(params)) if (v != null) url.searchParams.set(k, String(v));
	return parse<T>(await fetch(url.toString()));
}

export async function apiPost<T = ApiResult>(body: Record<string, unknown>): Promise<T> {
	return parse<T>(
		await fetch(import.meta.env.VITE_GAS_URL, { method: 'POST', body: JSON.stringify(body) })
	);
}
