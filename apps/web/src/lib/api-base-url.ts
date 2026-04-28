/**
 * Base URL for API calls from fetch / openapi-fetch.
 * In Docker, the server must call the Nest service directly; the browser should use the public HTTPS origin (or same-origin `/api`).
 */
export function getApiBaseUrl(): string {
	if (typeof window === "undefined") {
		return (
			process.env.INTERNAL_SERVER_URL ??
			process.env.NEXT_PUBLIC_SERVER_URL ??
			"https://localhost/api"
		);
	}
	return process.env.NEXT_PUBLIC_SERVER_URL ?? "/api";
}

/** For user-facing links and redirects (always the URL the browser should open). */
export function getPublicApiBaseUrl(): string {
	return process.env.NEXT_PUBLIC_SERVER_URL ?? "/api";
}
