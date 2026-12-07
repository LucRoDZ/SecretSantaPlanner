#!/usr/bin/env bash
# Smoke test of a running Santa Planner, local or production.
#
# Usage: scripts/smoke.sh [--quick] <base-url>   e.g. http://localhost:3000 or https://santa.lucaszivan.app
#   --quick  skip the login-limit check (deploy.sh uses it: no login attempts used up per deploy)
#
# Checks: health, home page, manifest, unknown invite link -> 404, session cookie flags (a throwaway
# account is created then deleted). Over HTTPS also: security headers, Secure cookie, and that a
# client-forged X-Forwarded-For does not get around the login limit (uses up this IP's 5 login
# attempts for one minute).
set -euo pipefail

quick=0
if [ "${1:-}" = --quick ]; then quick=1; shift; fi
base="${1:?usage: scripts/smoke.sh [--quick] <base-url>}"
base="${base%/}"
https=0
[[ "$base" == https://* ]] && https=1

failures=0
pass() { printf 'ok    %s\n' "$*"; }
fail() { printf 'FAIL  %s\n' "$*"; failures=$((failures + 1)); }
check() { # check <label> <command...>: pass when the command succeeds
  local label="$1"; shift
  if "$@"; then pass "$label"; else fail "$label"; fi
}

work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT
jar="$work/cookies"
csrf=(-H "X-Requested-With: XMLHttpRequest")

# status <url> [curl args...]: prints the HTTP status, the body goes to $work/body, headers to $work/headers
status() {
  local url="$1"; shift
  : >"$work/body"; : >"$work/headers"
  curl -sS -o "$work/body" -D "$work/headers" -w '%{http_code}' "$@" "$url" || echo 000
}
header() { grep -i "^$1:" "$work/headers" | tr -d '\r' | cut -d' ' -f2- | head -1; }

# 1. Health
code="$(status "$base/api/health")"
check "/api/health is 200 and ok" test "$code" = 200 -a -n "$(grep -o '"status":"ok"' "$work/body")"

# 2. Home page and manifest
code="$(status "$base/")"
check "home page is 200" test "$code" = 200
if [ "$https" -eq 1 ]; then
  check "HSTS on the home page" test -n "$(header strict-transport-security)"
  check "nosniff on the home page" test "$(header x-content-type-options)" = nosniff
  check "Referrer-Policy on the home page" test -n "$(header referrer-policy)"
  check "no X-Powered-By" test -z "$(header x-powered-by)"
fi
code="$(status "$base/manifest.webmanifest")"
check "manifest is 200" test "$code" = 200

# 3. Unknown invite link
code="$(status "$base/api/invites/not-a-real-code")"
check "unknown invite link is 404 INVITE_INVALID" test "$code" = 404 -a -n "$(grep -o INVITE_INVALID "$work/body")"
[ "$https" -eq 1 ] && check "nosniff on the API" test "$(header x-content-type-options)" = nosniff

# 4. Session cookie: throwaway account, created then deleted
pseudo="smoke-$(od -An -N4 -tx1 /dev/urandom | tr -d ' \n')"
password="Smoke-$(od -An -N12 -tx1 /dev/urandom | tr -d ' \n')"
code="$(status "$base/api/auth/register" -c "$jar" "${csrf[@]}" -F "pseudo=$pseudo" -F "password=$password")"
check "register a throwaway account is 201" test "$code" = 201
cookie="$(grep -i '^set-cookie:' "$work/headers" | tr -d '\r' | head -1)"
check "session cookie is HttpOnly" grep -qi 'httponly' <<<"$cookie"
check "session cookie is SameSite=Lax" grep -qi 'samesite=lax' <<<"$cookie"
[ "$https" -eq 1 ] && check "session cookie is Secure" grep -qi '; *secure' <<<"$cookie"
code="$(status "$base/api/me" -b "$jar" "${csrf[@]}" -X DELETE -H 'Content-Type: application/json' \
  --data "{\"password\":\"$password\"}")"
check "throwaway account deleted (204)" test "$code" = 204

# 5. Forged X-Forwarded-For does not reset the login limit (production only: 5 per minute)
if [ "$https" -eq 1 ] && [ "$quick" -eq 0 ]; then
  limited=0
  for i in 1 2 3 4 5 6 7; do
    code="$(status "$base/api/auth/login" "${csrf[@]}" -H 'Content-Type: application/json' \
      -H "X-Forwarded-For: 203.0.113.$i" --data '{"pseudo":"smoke-nobody","password":"wrong-password"}')"
    if [ "$code" = 429 ]; then limited=1; break; fi
  done
  check "forged X-Forwarded-For still hits the login limit (429)" test "$limited" -eq 1
fi

echo
if [ "$failures" -gt 0 ]; then
  echo "smoke: $failures check(s) failed"
  exit 1
fi
echo "smoke: all checks passed"
