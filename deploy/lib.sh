# shellcheck shell=bash
# Shared by deploy/deploy.sh, scripts/backup.sh and scripts/restore-db.sh (sourced, not run).
# The production stack is deploy/compose.yml with the stack's .env, the same pair the Dockge
# stack /opt/forge/stacks/santa-planner/compose.yaml includes.
repo="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
ENV_FILE="${ENV_FILE:-/opt/forge/stacks/santa-planner/.env}"

dc() {
  docker compose -f "$repo/deploy/compose.yml" --env-file "$ENV_FILE" "$@"
}
