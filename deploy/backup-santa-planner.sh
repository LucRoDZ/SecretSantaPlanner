#!/usr/bin/env bash
# Daily backup of Santa Planner: database and avatars, 7 kept of each, in /opt/backups/santa-planner.
# Installed as /opt/scripts/backup-santa-planner.sh (root), run by /etc/cron.d/backup-santa-planner
# at 02:50 UTC. Log: /var/log/backup-santa-planner.log. Restore: /opt/README.md (Santa Planner).
set -euo pipefail

exec >>/var/log/backup-santa-planner.log 2>&1
echo "== $(date -Is)"
export BACKUP_DIR=/opt/backups/santa-planner BACKUP_KEEP=7
/opt/apps/santa-planner/scripts/backup.sh

# backup.sh exits 0 when the stack is stopped: here a fresh backup is required.
for pattern in 'santa-planner-*.sql.gz' 'avatars-*.tar.gz'; do
  if ! find "$BACKUP_DIR" -maxdepth 1 -name "$pattern" -mmin -10 | grep -q .; then
    echo "ERROR: no fresh backup for $pattern"
    exit 1
  fi
done
echo "OK"
