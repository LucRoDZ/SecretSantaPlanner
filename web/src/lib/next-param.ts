/** Where to go after logging in. Only same-site paths are accepted (no open redirect). */
export const DEFAULT_AFTER_LOGIN = "/groups";

export function safeNext(raw: string | null | undefined, fallback = DEFAULT_AFTER_LOGIN): string {
  if (!raw || !raw.startsWith("/") || raw.startsWith("//") || raw.startsWith("/\\")) {
    return fallback;
  }
  return raw;
}

/** /login (or /register) with the page to come back to. */
export function authUrl(page: "/login" | "/register", next?: string | null, expired = false) {
  const params = new URLSearchParams();
  const target = safeNext(next, "");
  if (target) params.set("next", target);
  if (expired) params.set("expired", "1");
  const query = params.toString();
  return query ? `${page}?${query}` : page;
}
