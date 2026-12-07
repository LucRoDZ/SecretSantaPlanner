#!/usr/bin/env bash
# Deploys Santa Planner on the server, from the clone in /opt/apps/santa-planner (user ubuntu).
#
#   deploy/deploy.sh               back up, git pull, build, restart, wait for the healthchecks
#   deploy/deploy.sh <ref>         same, on a given commit or tag (detached HEAD)
#   deploy/deploy.sh --no-backup   skip the backup
#
# If the new version does not build, is not healthy in time, or fails the smoke test, the previous
# commit is rebuilt and restarted, and the script fails. A version that added a migration cannot be rolled back this way: restore the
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

# Chained with &&: inside `if` or `||`, bash ignores set -e, so a failed build must stop here.
release() {
  dc build && dc up -d --remove-orphans && healthy
}

# smoke: the quick smoke test over HTTPS; Traefik may still be fetching a new host's certificate.
smoke() {
  local host out try
  host="$(grep -E '^SANTA_HOST=' "$ENV_FILE" | cut -d= -f2-)"
  [ -n "$host" ] || return 0
  for try in 1 2 3 4 5 6; do
    if out="$(scripts/smoke.sh --quick "https://$host" 2>&1)"; then echo "${out##*$'\n'}"; return 0; fi
    [ "$try" -lt 6 ] && sleep 10
  done
  echo "$out"
  return 1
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
  # A branch name means its remote tip, never a stale local branch.
  target="$(git rev-parse --verify -q "origin/$ref^{commit}" || git rev-parse --verify "$ref^{commit}")" \
    || die "unknown ref: $ref"
  git checkout --quiet --detach "$target"
elif git symbolic-ref -q HEAD >/dev/null; then
  git pull --ff-only --quiet
else
  echo "detached HEAD on $(git rev-parse --short HEAD): deploying it as is"
fi
echo "$(git rev-parse --short "$previous") -> $(git rev-parse --short HEAD)"

step "4/6 Build and start (healthchecks: ${HEALTH_TIMEOUT} s max)"
failed=""
if ! release; then
  failed="build or healthchecks"
  dc ps -a
  dc logs --tail=40
else
  dc ps
  step "5/6 Smoke test"
  smoke || failed="smoke test"
fi
if [ -n "$failed" ]; then
  if [ "$(git rev-parse HEAD)" != "$previous" ]; then
    step "Rollback to $(git rev-parse --short "$previous") ($failed failed)"
    git checkout --quiet --detach "$previous"
    release || die "the previous version is not healthy either: see the logs above."
    die "$failed failed; rolled back to $(git rev-parse --short "$previous") (detached HEAD)."
  fi
  die "$failed failed."
fi

step "6/6 Prune dangling images"
docker image prune -f >/dev/null

printf '\nDeployed %s.\n' "$(git rev-parse --short HEAD)"
