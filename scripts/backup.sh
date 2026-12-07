#!/usr/bin/env bash
# Backs up the production database (pg_dump, gzip) and the avatars (tar.gz), keeps the newest N of each.
#
# Usage: scripts/backup.sh
# Environment:
#   BACKUP_DIR   target directory                 (default: <repo>/backups)
#   BACKUP_KEEP  number of backups of each kind   (default: 7)
#   ENV_FILE     stack .env                       (default: /opt/forge/stacks/santa-planner/.env)
#
# Exits 0 without a backup when the stack is not running yet (first deployment), 1 on any error.
set -euo pipefail
umask 077 # dumps hold password hashes: owner only

# shellcheck source=SCRIPTDIR/../deploy/lib.sh
source "$(dirname "${BASH_SOURCE[0]}")/../deploy/lib.sh"

backup_dir="${BACKUP_DIR:-$repo/backups}"
keep="${BACKUP_KEEP:-7}"
[[ "$keep" =~ ^[1-9][0-9]*$ ]] || { echo "backup: BACKUP_KEEP must be a positive integer" >&2; exit 2; }

if ! running="$(dc ps --status running --services)"; then
  echo "backup: cannot query Docker Compose, no backup made" >&2
  exit 1
fi
if ! grep -qx db <<<"$running"; then
  echo "backup: the database is not running, nothing to back up"
  exit 0
fi

mkdir -p "$backup_dir"
stamp="$(date +%Y%m%d-%H%M%S)"
db_file="$backup_dir/santa-planner-$stamp.sql.gz"
av_file="$backup_dir/avatars-$stamp.tar.gz"
trap 'rm -f "$db_file.partial" "$av_file.partial"' EXIT

# The container reads its own credentials: no secret on the command line.
dc exec -T db sh -c 'pg_dump --no-owner --no-privileges -U "$POSTGRES_USER" -d "$POSTGRES_DB"' \
  | gzip >"$db_file.partial"
gzip -t "$db_file.partial" && [ -s "$db_file.partial" ] || { echo "backup: empty or corrupt dump" >&2; exit 1; }
mv "$db_file.partial" "$db_file"
echo "backup: $db_file ($(du -h "$db_file" | cut -f1))"

if grep -qx api <<<"$running"; then
  dc exec -T api tar -czf - -C /data/avatars . >"$av_file.partial"
  gzip -t "$av_file.partial" || { echo "backup: corrupt avatars archive" >&2; exit 1; }
  mv "$av_file.partial" "$av_file"
  echo "backup: $av_file ($(du -h "$av_file" | cut -f1))"
else
  echo "backup: the api is not running, avatars skipped"
fi
trap - EXIT

# Rotation: names sort chronologically, keep the newest $keep of each kind.
for pattern in 'santa-planner-*.sql.gz' 'avatars-*.tar.gz'; do
  mapfile -t files < <(find "$backup_dir" -maxdepth 1 -name "$pattern" -printf '%f\n' | sort)
  excess=$((${#files[@]} - keep))
  if ((excess > 0)); then
    for old in "${files[@]:0:excess}"; do
      rm -f -- "${backup_dir:?}/$old"
      echo "backup: removed $old"
    done
  fi
done
