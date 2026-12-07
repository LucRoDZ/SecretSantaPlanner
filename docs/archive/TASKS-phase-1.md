# Phase 1 archivée (PR #1)

## Phase 1 : Fondations (branche `phase-1-fondations`) : 10 tâches

> Contrat, vagues, avancement : `docs/phase-1.md`.

- [x] **1.1 Mettre le cahier à jour (pilote)** (7709ef1)
  - Résultat : cahier v1.3 cohérent avec les décisions D1 à D26.
  - Fichiers : `docs/cahier-des-charges.md`.
  - Comportement : retirer Figma (S01–S16 décrits par `docs/design-log.md`, 17 et 19.4/19.6 réécrits), Caddy remplacé par Traefik du VPS (9.1, 10, 16 phase 6), F26 en phase 3, page `/privacy`, colonne `draw_cancelled_at`, codes d'erreur ajoutés (`ADMIN_CANNOT_LEAVE`, `CSRF_HEADER_MISSING`, `RATE_LIMITED`, `VALIDATION_ERROR`), exemple d'erreur en anglais, Q6/Q7 tranchées.
  - Tests : aucun.
  - Fin : `grep -c -i "figma\|caddy" docs/cahier-des-charges.md` ne renvoie que des mentions historiques explicites.

- [x] **1.2 Squelette API** (1797ff4)
  - Résultat : FastAPI démarre, `/api/health` répond, format d'erreur unique.
  - Fichiers : `api/pyproject.toml`, `api/uv.lock`, `api/app/main.py`, `api/app/core/{config,db,errors,logging,ratelimit}.py`, `api/alembic.ini`, `api/alembic/env.py`, `api/alembic/versions/0001_extensions.py` (citext, pgcrypto), `api/app/tests/{conftest,test_health,test_errors}.py`, `api/Dockerfile`.
  - Comportement : config par variables d'environnement (pydantic-settings) ; `/api/health` → 200 `{"status":"ok","db":"ok"}`, 503 si la base est injoignable ; toute erreur → `{"error":{"code","message"}}` (422 → `VALIDATION_ERROR`, 404, 500 sans détail interne) ; journal JSON avec identifiant de requête (`X-Request-ID`) ; aucun secret journalisé.
  - Tests : santé, base coupée, format des erreurs 404/422/500.
  - Fin : `cd api && uv run ruff check . && uv run ruff format --check . && uv run mypy app && uv run pytest -q` vert.

- [x] **1.3 Squelette web, jetons et textes** (4dee8dc, f25cbb5, 77b1e9f)
  - Résultat : Next.js démarre avec la palette, les thèmes et les polices de la section 8.
  - Fichiers : `web/package.json`, `pnpm-lock.yaml`, `web/next.config.ts`, `web/tsconfig.json`, `web/eslint.config.mjs`, `web/vitest.config.ts`, `web/playwright.config.ts`, `web/src/app/layout.tsx`, `web/src/styles/{tokens,globals}.css`, `web/src/messages/en.json`, `web/src/lib/{i18n,api}.ts`, `web/Dockerfile`.
  - Comportement : `<html lang="en">`, clair/sombre par `prefers-color-scheme`, thèmes `red|pine|graphite` par `data-theme`, Public Sans + Young Serif auto-hébergées, `t("key")` lit `en.json` (clé absente = erreur de type), `api.ts` ajoute `X-Requested-With`, `credentials: "same-origin"`, et transforme les erreurs en `ApiError{code,message,status}` ; réécriture `/api/*` vers `API_URL`.
  - Tests : `i18n` (clé connue, clé absente), `api.ts` (en-tête, parsing d'erreur, erreur réseau).
  - Fin : `cd web && pnpm lint && pnpm typecheck && pnpm vitest run && pnpm build` vert.

- [x] **1.4 Primitives d'interface : saisie et identité** (8dd8ebb, 67c7fd1)
  - Résultat : composants de base habillés selon 8.5 et 8.7.
  - Fichiers : `web/src/components/ui/{Button,TextField,PasswordField,Avatar,AvatarStack,Badge,ProgressBar,Switch,SegmentedControl}.tsx` et leurs tests.
  - Comportement : Button primaire/secondaire/danger/fantôme, désactivé, chargement (désactivé pendant l'envoi, anti double clic), 50 px ; TextField à libellé flottant avec erreur liée par `aria-describedby` ; Avatar photo ou initiale, `alt` ; cibles ≥ 44 px.
  - Tests : rendu des états, accessibilité des libellés, double clic ignoré en chargement.
  - Fin : `cd web && pnpm vitest run src/components/ui` vert.

- [x] **1.5 Primitives d'interface : structure** (39945bf)
  - Résultat : navigation, feuilles et retours utilisateur.
  - Fichiers : `web/src/components/ui/{NavBar,ActionBar,Sheet,ConfirmSheet,Toast,GroupedList}.tsx`, `web/src/components/layout/AppShell.tsx` et tests.
  - Comportement : grand titre qui se réduit au défilement ; flou seulement sur NavBar et ActionBar ; Sheet (Radix Dialog) en feuille basse avec poignée, focus piégé, Échap ; ConfirmSheet = titre + conséquence + boutons, saisie de confirmation facultative ; largeur max 480 px ; zones sûres.
  - Tests : ouverture/fermeture, focus, confirmation par saisie, toast annoncé (`role="status"`).
  - Fin : `cd web && pnpm vitest run src/components` vert.

- [x] **1.6 Accueil S01 et journal de design** (417f324, 10d2adb)
  - Résultat : page d'accueil asymétrique et décisions de direction écrites.
  - Fichiers : `web/src/app/(public)/page.tsx`, `web/src/components/brand/{Logo,HomeIllustration}.tsx` (SVG dessiné), `docs/design-log.md`.
  - Comportement : un message dans la voix 19.3, une illustration, “Create account” et “Log in” ; le journal liste police, couleurs, rayons, rôle du rouge, élément distinctif, cinq directions pour S01/S04/S06/S09 avec les deux plus attendues rejetées et la raison.
  - Tests : unitaire de la page (liens vers `/register` et `/login`).
  - Fin : `pnpm vitest run` vert et capture clair/sombre jointe à la PR.

- [x] **1.7 Script anti-slop** (3cd5e86)
  - Résultat : `scripts/check-slop.sh` applique 19.5.
  - Fichiers : `scripts/check-slop.sh`, `scripts/tests/check-slop.test.sh`, `scripts/tests/fixtures/*`.
  - Comportement : échoue (code 1, fichier:ligne) sur `background-clip: text`, `bg-gradient-to` hors `components/reveal/`, `indigo-|violet-|purple-|amber-`, `backdrop-blur` hors NavBar/ActionBar, police Inter, Lorem ipsum, John Doe, Acme, emoji dans `components/` et `app/`, texte d'interface en dur dans le JSX ou dans `aria-label|placeholder|title|alt` (exception par commentaire `slop-allow`).
  - Tests : une fixture par règle (doit échouer) et une fixture propre (doit passer).
  - Fin : `scripts/tests/check-slop.test.sh && scripts/check-slop.sh` vert.

- [x] **1.8 Docker Compose de développement** (b8acc70)
  - Résultat : `docker compose up` lance db, api et web.
  - Fichiers : `docker-compose.yml`, `.env.example`, `.gitignore`, `.dockerignore`, `README.md` (installation et lancement).
  - Comportement : PostgreSQL 16 avec healthcheck, API attend la base et applique les migrations, web sur :3000, volume avatars, aucun secret réel.
  - Tests : aucun (observation).
  - Fin : `docker compose up -d --build && curl -sf localhost:3000/api/health` renvoie `"ok"`.

- [x] **1.9 Chaîne de contrat OpenAPI (pilote)** (ab2a87b)
  - Résultat : types web générés depuis l'API.
  - Fichiers : `api/scripts/export_openapi.py`, `web/openapi.json`, `web/src/lib/api-types.ts`, script `gen:api` de `web/package.json`.
  - Comportement : export sans base ni serveur ; `pnpm gen:api` régénère les deux fichiers.
  - Tests : aucun (la CI contrôle la dérive).
  - Fin : `pnpm --dir web gen:api && git diff --exit-code web/` vert.

- [x] **1.10 Intégration continue** (58c4542)
  - Résultat : CI sur chaque push et PR.
  - Fichiers : `.github/workflows/ci.yml`.
  - Comportement : jobs `slop`, `api` (service PostgreSQL 16), `web` (lint, typecheck, tests, build), `contract` (dérive des types), `e2e` (compose + Playwright, rapport en artefact) ; cache uv et pnpm.
  - Tests : e2e minimal `web/tests/e2e/smoke.spec.ts` (S01 s'affiche, `/api/health` ok).
  - Fin : `gh pr checks` tout vert.

## Critères de fin de phase 1
- [x] CI verte sur la PR, jobs slop, api, web, contract, e2e (1.10)
- [x] `/api/health` et format d'erreur unique (1.2, `test_health`, `test_errors`)
- [ ] Palette, thèmes et polices de la section 8 en place, S01 en clair et sombre (1.3, 1.6, à valider par l'utilisateur à l'œil)
- [x] `scripts/check-slop.sh` en CI (1.7, 53b6f00)

