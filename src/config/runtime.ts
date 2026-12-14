// Runtime capability flags.
//
// The Afrihost deployment is a pure static bundle with no application server, so
// every /api/* route resolves to the SPA fallback and returns index.html. Code
// that would call a JSON API must fail closed instead of attempting the request.

/**
 * True only when the build is intentionally paired with a backend.
 * Set VITE_AUTOSPEC_API_ENABLED=true at build time to opt in.
 */
export const SERVER_API_ENABLED: boolean = import.meta.env.VITE_AUTOSPEC_API_ENABLED === 'true';

/** Reason string surfaced to UI layers when a server-backed feature is unavailable. */
export const SERVER_API_UNAVAILABLE_MESSAGE =
  'This feature requires the connected AutoSpec server API and is unavailable in the offline static build.';
