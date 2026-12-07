# Phase 1 : Fondations

Branche `phase-1-fondations`. Tâches 1.1 à 1.10 de `TASKS.md`.

## Avancement

| Vague | Cluster | Tâches | Par | Statut | Commits |
| --- | --- | --- | --- | --- | --- |
| 0 | Cahier | 1.1 | pilote | fait | 7709ef1 |
| 0 | Contrat | journal de design, ce document | pilote | fait | ca6d520 |
| 2 | Contrat vague 2 | clés `ui.*`, `t()` avec `{placeholders}`, `Button` | pilote | fait | a24cfb2, 18e8c6a, 67c7fd1 |
| 1 | A API | 1.2 | worker | fusionné | 1797ff4 |
| 1 | B Web | 1.3 | worker + pilote | fusionné | 4dee8dc, f25cbb5, 77b1e9f |
| 1 | C Anti-slop | 1.7 | worker | fusionné | 3cd5e86 |
| 2 | D Primitives saisie | 1.4 | worker | fusionné | 8dd8ebb |
| 2 | E Primitives structure | 1.5 | worker | fusionné | 39945bf |
| 2 | F Accueil | 1.6 | worker | fusionné | 417f324 |
| 3 | Compose, contrat, CI | 1.8, 1.9, 1.10 | pilote | fait | b8acc70, ab2a87b, 58c4542 |

## Contrat (figé pour la phase)

### Ports, services, variables
- db : PostgreSQL 16, port 5432, utilisateur/mot de passe/base de dev `santa`/`santa`/`santa` ; base de test `santa_test` (créée par les tests si absente).
- api : port 8000, toutes les routes sous `/api` (`/api/health`, `/api/openapi.json`, `/api/docs`).
- web : port 3000 ; Next réécrit `/api/:path*` vers `${API_URL}/api/:path*` (défaut `http://localhost:8000`).
- Variables API (pydantic-settings, sans préfixe) : `DATABASE_URL` (`postgresql+psycopg://santa:santa@localhost:5432/santa`), `TEST_DATABASE_URL` (`…/santa_test`), `COOKIE_SECURE` (bool, défaut `true`), `AVATAR_DIR` (défaut `./data/avatars`), `LOG_LEVEL` (défaut `INFO`), `ENVIRONMENT` (`dev|test|prod`).
- Variables web : `API_URL` (serveur seulement).

### API
- Paquet Python `app` dans `api/`, géré par uv (`api/pyproject.toml`, `api/uv.lock`), Python 3.12 ; outils : ruff (lint + format, ligne 100), mypy strict sur `app`, pytest.
- Format d'erreur unique : `{"error": {"code": "<UPPER_SNAKE>", "message": "<anglais, voix 19.3>"}}`. Classe `AppError(status_code, code, message)` dans `app/core/errors.py`, levée par les services et routes ; gestionnaires pour `AppError`, `RequestValidationError` (422 `VALIDATION_ERROR`, détails des champs dans `error.fields: [{"field","message"}]`), `HTTPException` (404 → `NOT_FOUND`, 405 → `METHOD_NOT_ALLOWED`), exception inattendue (500 `INTERNAL_ERROR`, message générique dans la voix 19.3, trace seulement dans le journal).
- Session SQLAlchemy : dépendance `get_db()` dans `app/core/db.py` ; `Base = DeclarativeBase` dans `app/core/db.py` ; les modèles des phases suivantes en héritent.
- Tests : fixture `db` qui ouvre une connexion, une transaction englobante et la défait à la fin ; fixture `client` (TestClient httpx) qui surcharge `get_db`. Les migrations Alembic sont appliquées une fois par session de test sur `santa_test`.
- Limiteur : instance `limiter` (slowapi, clé = IP du client) dans `app/core/ratelimit.py`, branché dans `main.py`, dépassement → 429 `RATE_LIMITED` au format unique. Désactivable en test par `limiter.enabled = False`.

### Web
- `web/` autonome : `web/package.json` avec `"packageManager": "pnpm@10.34.9"`, `web/pnpm-lock.yaml`, Next.js 15.5, React 19, TypeScript strict, Tailwind 4 (`@tailwindcss/postcss`), ESLint (config plate Next), Vitest + jsdom + Testing Library, Playwright.
- Scripts : `dev`, `build`, `start`, `lint`, `typecheck` (`tsc --noEmit`), `test` (vitest), `e2e` (playwright), `gen:api` (ajouté en 1.9).
- Arborescence : `src/app/(public)/`, `src/app/(app)/`, `src/components/{ui,layout,brand}/`, `src/lib/`, `src/messages/en.json`, `src/styles/{tokens,globals}.css`, `tests/unit/` (tests hors composants), `tests/e2e/`. Les tests de composants vivent à côté : `Button.test.tsx`.
- Jetons : section 4 de `docs/design-log.md` (noms exacts des variables et des utilitaires).
- Textes : tout texte visible ou annoncé (y compris `aria-label`, `placeholder`, `alt`, `title`) vient de `t("<clé>")` ; `en.json` est un objet imbriqué par écran ou domaine (`common`, `ui`, `home`, `errors`, …) ; `t` est typé sur les clés (chemins pointés) ; une clé absente est une erreur de typecheck.
- Client API (`src/lib/api.ts`) : `api<T>(path, { method, json, formData, signal })` → `Promise<T>` ; ajoute `X-Requested-With: fetch`, `credentials: "same-origin"`, `Accept: application/json` ; erreur HTTP → `throw new ApiError(status, code, message, fields?)` ; erreur réseau → `ApiError(0, "NETWORK_ERROR", t("errors.network"))`.
- Composants UI : exports nommés, un composant par fichier, props typées, `className` fusionné avec `clsx` + `tailwind-merge` via `cn()` dans `src/lib/cn.ts` (créé en 1.3).
- Page `/` provisoire créée en 1.3 dans `src/app/(public)/page.tsx`, remplacée en 1.6.

### Anti-slop
- Exceptions par chemin : `backdrop-blur`/`backdrop-filter` autorisés seulement dans `web/src/components/ui/NavBar.tsx` et `ActionBar.tsx` ; dégradés seulement sous `web/src/components/reveal/`.
- Exception ligne par ligne : commentaire contenant `slop-allow` sur la même ligne ou la ligne précédente, avec une raison.
- Le script analyse `web/src` (sauf `*.test.*`, `messages/`) et sort en 0 si `web/src` n'existe pas encore.

## Décisions de la phase
- P1.1 : `docs/design-log.md` écrit par le pilote comme contrat visuel (la tâche 1.6 réalise S01 sans le modifier).
- P1.2 : pnpm 10.34.9 fixé (pnpm 12 par corepack échoue sur la machine de dev).
- P1.3 : en sombre, texte noir sur les boutons d'accent (contraste AA), voir journal de design section 5.
- P1.4 : `OperationalError` → 503 `SERVICE_UNAVAILABLE` sur toute route ; `/api/health` renvoie `{"status":"degraded","db":"down"}`.
- P1.5 : accent pressé = `color-mix(accent 85 %, noir)`, recalculé sur chaque élément `[data-theme]` ; thèmes applicables à n'importe quel conteneur.
- P1.6 : `t(key, vars)` remplace `{nom}` ; clés partagées des primitives sous `ui.*` (contrat de la vague 2, seuls les workers D et E les utilisent, aucun n'édite `en.json` sauf F pour `home.*`).
- P1.7 : ESLint 9 et TypeScript 5.9 épinglés (compatibilité `eslint-config-next` 15.5).
- P1.8 : `Button` écrit par le pilote (contrat partagé par D, E, F) ; `buttonClasses` dans un module sans "use client" pour les pages serveur.
- P1.9 : Next intègre les rewrites au build : `API_URL` est un argument de build de l'image web.
- P1.10 : police d'interface : Public Sans placée avant tout `system-ui` (sinon jamais chargée hors Apple).
- P1.11 : captures de référence des écrans dans `docs/captures/`.
- P1.12 : revue de clôture : 8 problèmes confirmés, tous corrigés (53b6f00), dont 2 faux négatifs de check-slop (texte JSX multiligne, props de texte).
- P1.13 : revue complète de la PR #1 (Copilot indisponible, quota) : 1 problème important (limite par IP partagée derrière la réécriture) et 9 mineurs, tous corrigés (50b46ad).
