#!/usr/bin/env bash
# Tests for check-slop.sh: one fixture per rule must fail, clean must pass.
set -euo pipefail

HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SCRIPT="$HERE/../check-slop.sh"
FIXTURES="$HERE/fixtures"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

PASS=0
FAIL=0

# report <0 ok|1 fail> <name> [detail]
report() {
  if [[ "$1" -eq 0 ]]; then
    PASS=$((PASS + 1))
    echo "ok   $2"
  else
    FAIL=$((FAIL + 1))
    echo "FAIL $2: ${3:-}"
  fi
}

# expect_fail <fixture> <expected "file:line:" prefix>
expect_fail() {
  local name="$1" expected="$2" root="$TMP/$1" out code=0
  mkdir -p "$root"
  cp -r "$FIXTURES/$name/." "$root/"
  out="$("$SCRIPT" "$root")" || code=$?
  if [[ $code -ne 1 ]]; then
    report 1 "$name" "exit code $code, expected 1"
  elif ! grep -qF "$expected" <<<"$out"; then
    report 1 "$name" "missing '$expected' in: $out"
  else
    report 0 "$name"
  fi
}

expect_fail clip-text web/src/app/a.css:2:
expect_fail gradient web/src/app/a.css:2:
expect_fail palette web/src/components/A.tsx:1:
expect_fail blur web/src/components/A.tsx:1:
expect_fail font web/src/app/a.css:2:
expect_fail content web/src/app/page.ts:1:
expect_fail emoji web/src/components/A.tsx:1:
expect_fail jsx-text web/src/components/A.tsx:2:
expect_fail attr-text web/src/components/A.tsx:2:
expect_fail jsx-multiline web/src/components/A.tsx:3:
expect_fail jsx-literal web/src/components/A.tsx:2:
expect_fail attr-prop web/src/components/A.tsx:2:

# Clean fixture must pass.
mkdir -p "$TMP/clean"
cp -r "$FIXTURES/clean/." "$TMP/clean/"
code=0
out="$("$SCRIPT" "$TMP/clean")" || code=$?
if [[ $code -eq 0 ]]; then report 0 clean; else report 1 clean "exit $code: $out"; fi

# Root without web/src must pass.
mkdir -p "$TMP/empty"
code=0
"$SCRIPT" "$TMP/empty" >/dev/null || code=$?
if [[ $code -eq 0 ]]; then report 0 no-web-src; else report 1 no-web-src "exit $code"; fi

# A grep that cannot run (here: no PCRE support) must fail the check, not pass it silently.
mkdir -p "$TMP/fakebin" "$TMP/broken"
cp -r "$FIXTURES/clean/." "$TMP/broken/"
printf '#!/bin/sh\necho "grep: invalid option -- P" >&2\nexit 2\n' > "$TMP/fakebin/grep"
chmod +x "$TMP/fakebin/grep"
code=0
PATH="$TMP/fakebin:$PATH" "$SCRIPT" "$TMP/broken" >/dev/null 2>&1 || code=$?
if [[ $code -eq 2 ]]; then report 0 broken-grep; else report 1 broken-grep "exit $code, expected 2"; fi

echo "passed: $PASS, failed: $FAIL"
[[ $FAIL -eq 0 ]]
