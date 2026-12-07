#!/usr/bin/env bash
# Deploys Santa Planner on the server, from the clone in /opt/apps/santa-planner (user ubuntu).
#
#   deploy/deploy.sh               back up, git pull, build, restart, wait for the healthchecks
#   deploy/deploy.sh <ref>         same, on a given commit or tag (detached HEAD)
#   deploy/deploy.sh --no-backup   skip the backup
#
# If the new version is not healthy in time, the previous commit is rebuilt and restarted, and
# the script fails. A version that added a migration cannot be rolled back this way: restore the
# backup taken at step 2 (scripts/restore-db.sh, see /opt/README.md).
set -euo pipefail

# shellcheck source=SCRIPTDIR/lib.sh
source "$(dirname "${BASH_SOURCE[0]}")/lib.sh"
cd "$repo"

HEALTH_TIMEOUT="${HEALTH_TIMEOUT:-180}"
backup=1
ref=""
for arg in "$@"; do
  case "$arg" in
    --no-backup) backup=0 ;;
    -h | --help) sed -n '2,10p' "${BASH_SOURCE[0]}" | sed 's/^# \{0,1\}//'; exit 0 ;;
    -*) echo "deploy: unknown option $arg" >&2; exit 2 ;;
    *) ref="$arg" ;;
  esac
done

step() { printf '\n==> %s\n' "$*"; }
die() { echo "deploy: $*" >&2; exit 1; }

# healthy: true once every service runs and every healthcheck says healthy, false after the timeout.
healthy() {
  local deadline=$((SECONDS + HEALTH_TIMEOUT)) states pending service state health
  while true; do
    states="$(dc ps -a --format '{{.Service}}|{{.State}}|{{.Health}}')" || return 1
    pending=0
    [ -n "$states" ] || pending=1
    while IFS='|' read -r service state health; do
      [ -n "$service" ] || continue
      if [ "$state" != running ] || { [ -n "$health" ] && [ "$health" != healthy ]; }; then pending=1; fi
    done <<<"$states"
    [ "$pending" -eq 0 ] && return 0
    ((SECONDS < deadline)) || return 1
    sleep 3
  done
}

release() {
  dc build
  dc up -d --remove-orphans
  healthy
}

step "1/6 Environment"
[ -f "$ENV_FILE" ] || die "$ENV_FILE not found: copy deploy/.env.production.example there (mode 600)."
docker info >/dev/null 2>&1 || die "Docker does not answer."

step "2/6 Backup"
if [ "$backup" -eq 1 ]; then scripts/backup.sh; else echo "skipped (--no-backup)"; fi

step "3/6 Code"
previous="$(git rev-parse HEAD)"
if [ -n "$ref" ]; then
  git fetch --quiet origin
  git checkout --quiet --detach "$ref"
elif git symbolic-ref -q HEAD >/dev/null; then
  git pull --ff-only --quiet
else
  echo "detached HEAD on $(git rev-parse --short HEAD): deploying it as is"
fi
echo "$(git rev-parse --short "$previous") -> $(git rev-parse --short HEAD)"

step "4/6 Build and start (healthchecks: ${HEALTH_TIMEOUT} s max)"
if ! release; then
  dc ps -a
  dc logs --tail=40
  if [ "$(git rev-parse HEAD)" != "$previous" ]; then
    step "Rollback to $(git rev-parse --short "$previous")"
    git checkout --quiet --detach "$previous"
    release || die "the previous version is not healthy either: see the logs above."
    die "new version unhealthy; rolled back to $(git rev-parse --short "$previous") (detached HEAD)."
  fi
  die "services are not healthy."
fi
dc ps

step "5/6 Smoke test"
host="$(grep -E '^SANTA_HOST=' "$ENV_FILE" | cut -d= -f2-)"
# Traefik may still be fetching the certificate of a new host: a few tries before failing.
if [ -n "$host" ]; then
  for try in 1 2 3 4 5 6; do
    if out="$(scripts/smoke.sh --quick "https://$host" 2>&1)"; then echo "${out##*$'\n'}"; break; fi
    [ "$try" -lt 6 ] || { echo "$out"; die "smoke test failed."; }
    sleep 10
  done
fi

step "6/6 Prune dangling images"
docker image prune -f >/dev/null

printf '\nDeployed %s.\n' "$(git rev-parse --short HEAD)"
