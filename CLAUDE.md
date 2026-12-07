# Santa Planner

Application web mobile-first de Secret Santa entre amis. Référentiel unique : `docs/cahier-des-charges.md` (IDs F, RG, S, R stables). Suivi : `TASKS.md`. Pile : FastAPI + PostgreSQL 16 (`api/`), Next.js 15 (`web/`). Interface en anglais, documentation en français, commits en anglais.

## Méthode de travail

- Pilote (Opus) : planifie, écrit le contrat de chaque phase, fusionne, relit, tient `TASKS.md` et `docs/phase-<n>.md`. Workers (Sonnet, `.claude/agents/worker.md`) : un cluster de tâches aux fichiers disjoints, chacun dans son worktree. Revue de clôture : `.claude/agents/reviewer.md`.
- Une phase = une branche `phase-<n>-<slug>` depuis `master` ; jamais de commit sur `master` ; fusion de la PR seulement sur demande explicite, CI verte.
- Une tâche = un commit ; on coche avec le hash court.
- Le cahier des charges prime. Rien hors périmètre.
- Lire peu : `grep`, plages de lignes, sorties tronquées.
- Vérification ciblée par tâche ; suite complète en clôture et en CI (`gh pr checks` après chaque push).
- Décision manquante : choix le plus simple et réversible, une ligne dans « Décisions prises » de `TASKS.md`, on continue. Arrêt seulement si c'est irréversible ou si le périmètre change.
- Pas de compte rendu de session dans les fichiers : une ligne par tâche cochée, une ligne par décision.
- Aucun secret dans le dépôt ni dans la CI.
- Déploiement (phase 6) : autorisé par l'utilisateur sur le VPS (`ssh ubuntu@149.202.56.100`), en suivant `/opt/README.md` du serveur ; aucune autre application du serveur ne doit être touchée.
- Marqueurs `STOP: validation requise` et `ALL DONE` : seuls sur la dernière ligne de `TASKS.md`.

## Vérification

- API : `cd api && uv run ruff check . && uv run ruff format --check . && uv run mypy app && uv run pytest -q`
- Web : `cd web && pnpm lint && pnpm typecheck && pnpm vitest run && pnpm build`
- Anti-slop : `scripts/check-slop.sh`
- Bout en bout : `docker compose up -d --build && pnpm --dir web exec playwright test`
