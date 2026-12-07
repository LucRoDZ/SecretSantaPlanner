#!/usr/bin/env bash
# Anti-slop check (spec 19.5). Usage: scripts/check-slop.sh [root]
# Prints "file:line: rule : excerpt" per violation; exits 1 if any.
set -euo pipefail
export LC_ALL=C.UTF-8

ROOT="${1:-$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)}"
SRC="web/src"

if [[ ! -d "$ROOT/$SRC" ]]; then
  echo "check-slop: $SRC not found under $ROOT, nothing to check"
  exit 0
fi
cd "$ROOT"

FOUND=0
FILES=()

# Collect source files, skipping tests and message catalogs.
collect_files() {
  while IFS= read -r -d '' f; do FILES+=("$f"); done < <(
    find "$SRC" -type f \
      \( -name '*.ts' -o -name '*.tsx' -o -name '*.css' -o -name '*.js' -o -name '*.jsx' -o -name '*.mjs' \) \
      ! -name '*.test.*' ! -path "$SRC/messages/*" -print0 | sort -z
  )
}

# True if the line or the previous one carries a slop-allow marker.
is_allowed() {
  local file="$1" line="$2" from=$(($2 > 1 ? $2 - 1 : 1))
  sed -n "${from},${line}p" "$file" | grep -q 'slop-allow'
}

# scan <rule> <pcre> <include-path-regex|""> <exclude-path-regex|"">
scan() {
  local rule="$1" re="$2" inc="$3" exc="$4" targets=() f
  for f in "${FILES[@]}"; do
    if [[ -n "$inc" && ! "$f" =~ $inc ]]; then continue; fi
    if [[ -n "$exc" && "$f" =~ $exc ]]; then continue; fi
    targets+=("$f")
  done
  if [[ ${#targets[@]} -eq 0 ]]; then return 0; fi
  local hits rc=0
  hits="$(grep -HnP -e "$re" -- "${targets[@]}")" || rc=$?
  # grep exits 1 for "no match" only; 2 means it could not run (no PCRE, bad pattern): fail loudly.
  if [[ $rc -gt 1 ]]; then
    echo "check-slop: grep failed (exit $rc) on rule $rule; GNU grep with -P is required" >&2
    exit 2
  fi
  [[ -n "$hits" ]] && report_hits "$rule" <<<"$hits"
  return 0
}

# report_hits <rule>: reads "file:line:text" hits on stdin and prints the allowed-filtered ones.
report_hits() {
  local rule="$1" hit file rest line text
  while IFS= read -r hit; do
    file="${hit%%:*}"
    rest="${hit#*:}"
    line="${rest%%:*}"
    text="${rest#*:}"
    if is_allowed "$file" "$line"; then continue; fi
    text="$(echo "$text" | sed -E 's/^[[:space:]]+//' | cut -c1-100)"
    echo "$file:$line: $rule : $text"
    FOUND=1
  done
}

# 1. Gradient text.
rule_clip_text() {
  scan clip-text 'background-clip\s*:\s*text|bg-clip-text' "" ""
}

# 2. Gradients, allowed only in the reveal scene.
rule_gradient() {
  scan gradient 'bg-gradient-to|bg-linear-|linear-gradient|radial-gradient' "" '^web/src/components/reveal/'
}

# 3. Forbidden palette families.
rule_palette() {
  scan palette '(indigo|violet|purple|amber)-' "" ""
}

# 4. Frosted glass, allowed only in the two bars.
rule_blur() {
  scan blur 'backdrop-blur|backdrop-filter' "" '^web/src/components/ui/(NavBar|ActionBar)\.tsx$'
}

# 5. Forbidden typefaces.
rule_font() {
  scan font '@fontsource/inter|next/font/google.*\bInter\b|\bInter\b.*next/font/google|(font-family|fontFamily|--font[a-z-]*)\s*[:=][^;]*\b(Inter|Roboto|Arial)\b' "" ""
}

# 6. Placeholder content.
rule_content() {
  scan content 'John Doe|\bAcme\b|[Ll][Oo][Rr][Ee][Mm] [Ii][Pp][Ss][Uu][Mm]' "" ""
}

# 7. Emoji in UI code.
rule_emoji() {
  scan emoji '[\x{1F000}-\x{1FAFF}\x{2600}-\x{27BF}\x{2B50}\x{2B55}\x{FE0F}]' '^web/src/(components|app)/' ""
}

# 8a. Hard-coded JSX text between tags.
rule_jsx_text() {
  scan jsx-text '(?<![=\-])>\s*(?=[^<>{}]*[A-Za-z])[^<>{}\s][^<>{}]*[^<>{}\s]\s*<' '\.tsx$' ""
}

# 8b. Hard-coded text in accessibility attributes and in the text props of our primitives,
#     written as "..." / '...' or as {"..."} / {'...'}.
rule_attr_text() {
  scan attr-text "\\b(aria-label|placeholder|title|alt|label|confirmLabel|consequence|description)=(\"[^\"]*[A-Za-z][^\"]*\"|'[^']*[A-Za-z][^']*'|\\{\\s*([\"'])[^\"']*[A-Za-z][^\"']*\\3\\s*\\})" '\.tsx$' ""
}

# 8c. String literals rendered as JSX children: >{"Delete group"}<.
rule_jsx_literal() {
  scan jsx-literal "(?<![=\\w])\\{\\s*([\"'\x60])[^\"'\x60]*[A-Za-z][^\"'\x60]*\\1\\s*\\}" '\.tsx$' ""
}

# 8d. JSX text alone on its line (Prettier puts it there when the tag has props):
#     a line of plain words right after a line that ends an opening tag.
rule_jsx_text_multiline() {
  local f files=()
  for f in "${FILES[@]}"; do [[ "$f" =~ \.tsx$ ]] && files+=("$f"); done
  if [[ ${#files[@]} -eq 0 ]]; then return 0; fi
  local hits
  hits="$(perl -ne '
    if (/\S/) {
      if (defined $prev && $prev =~ /(?<![=\-])>\s*$/ && $prev !~ /^\s*(\/\/|\*)/
          && /^\s*[A-Za-z][^<>{}=;()\[\]`"]*$/ && /[A-Za-z]{2}/) {
        print "$ARGV:$.:$_";
      }
      $prev = $_;
    }
    if (eof) { close ARGV; undef $prev; }
  ' -- "${files[@]}")" || { echo "check-slop: perl failed on rule jsx-text" >&2; exit 2; }
  [[ -n "$hits" ]] && report_hits jsx-text <<<"$hits"
  return 0
}

collect_files
if [[ ${#FILES[@]} -gt 0 ]]; then
  rule_clip_text
  rule_gradient
  rule_palette
  rule_blur
  rule_font
  rule_content
  rule_emoji
  rule_jsx_text
  rule_jsx_text_multiline
  rule_jsx_literal
  rule_attr_text
fi

exit "$FOUND"
