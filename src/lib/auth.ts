// Staff auth is stateless: the Google ID token from Sign-In is stored locally
// and sent with every admin call; GAS verifies it on each request.
const KEY = 'salon-id-token';

export function getStoredToken(): string | null {
	return localStorage.getItem(KEY);
}

export function storeToken(token: string): void {
	localStorage.setItem(KEY, token);
}

export function clearToken(): void {
	localStorage.removeItem(KEY);
}
