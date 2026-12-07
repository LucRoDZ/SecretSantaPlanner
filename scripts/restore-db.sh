#!/usr/bin/env bash
# Restores a dump made by scripts/backup.sh.
#
# Usage: scripts/restore-db.sh [--force] <santa-planner-AAAAMMJJ-HHMMSS.sql.gz>
# Environment:
#   RESTORE_DB  target database (default: the application database)
#   ENV_FILE    stack .env      (default: /opt/forge/stacks/santa-planner/.env)
#
# A target that already holds data is refused unless --force, which erases it first.
# Live database: `docker compose ... stop api` before, `start api` after (see /opt/README.md).
# Avatars: dc exec -T api tar -xzf - -C /data/avatars < avatars-<date>.tar.gz
set -euo pipefail

# shellcheck source=SCRIPTDIR/../deploy/lib.sh
source "$(dirname "${BASH_SOURCE[0]}")/../deploy/lib.sh"

force=0
file=""
for arg in "$@"; do
  case "$arg" in
    --force) force=1 ;;
    -*) echo "restore-db: unknown option $arg" >&2; exit 2 ;;
    *) file="$arg" ;;
  esac
done
[ -n "$file" ] || { echo "usage: scripts/restore-db.sh [--force] <file.sql.gz>" >&2; exit 2; }
gzip -t "$file" 2>/dev/null || { echo "restore-db: $file is not a readable gzip archive" >&2; exit 1; }

# sql <database> <statement>: runs in the db container with its own credentials.
sql() {
  dc exec -T db sh -c 'PGOPTIONS="-c client_min_messages=warning" psql -v ON_ERROR_STOP=1 -At -U "$POSTGRES_USER" -d "$0" -c "$1"' "$1" "$2" </dev/null
}

target="${RESTORE_DB:-$(dc exec -T db sh -c 'printf %s "$POSTGRES_DB"' </dev/null)}"
tables="$(sql "$target" "select count(*) from pg_tables where schemaname = 'public'")"
if [ "$tables" != 0 ]; then
  if [ "$force" -ne 1 ]; then
    echo "restore-db: $target already has tables; run again with --force to replace them" >&2
    exit 1
  fi
  echo "restore-db: --force, erasing $target"
  sql "$target" "drop schema public cascade; create schema public" >/dev/null
fi

gzip -dc "$file" | dc exec -T db sh -c 'psql -q -v ON_ERROR_STOP=1 -U "$POSTGRES_USER" -d "$0" >/dev/null' "$target"
echo "restore-db: $file restored into $target"
