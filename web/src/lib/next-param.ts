/** Where to go after logging in. Only same-site paths are accepted (no open redirect). */
export const DEFAULT_AFTER_LOGIN = "/groups";

export function safeNext(raw: string | null | undefined, fallback = DEFAULT_AFTER_LOGIN): string {
  // Browsers strip tabs and newlines and read a backslash as "/", so "/\t/evil.com" becomes
  // "//evil.com": refuse those characters, then check the origin as the browser resolves it.
  if (!raw || !raw.startsWith("/") || /[\\\u0000-\u001f\u007f]/.test(raw)) return fallback;
  const base = "http://same.invalid";
  try {
    if (new URL(raw, base).origin !== base) return fallback;
  } catch {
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
