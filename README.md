# Santa Planner

Secret Santa entre amis, sur le web, pensé pour le téléphone : on crée un groupe, on partage le lien, on lance le tirage, chacun ouvre son cadeau. Personne ne se tire soi-même et personne, pas même l'organisateur, ne voit les tirages des autres.

- Cahier des charges : [`docs/cahier-des-charges.md`](docs/cahier-des-charges.md)
- Avancement : [`TASKS.md`](TASKS.md)
- Direction visuelle : [`docs/design-log.md`](docs/design-log.md)

## Pile

| Dossier | Contenu |
| --- | --- |
| `api/` | FastAPI (Python 3.12), SQLAlchemy 2, Alembic, PostgreSQL 16 ; dépendances par [uv](https://docs.astral.sh/uv/) |
| `web/` | Next.js 15, TypeScript, Tailwind 4 ; dépendances par pnpm 10 (Node 22) |
| `scripts/` | `check-slop.sh` (garde-fous d'interface, section 19 du cahier) |

## Lancer en local

Prérequis : Docker avec Compose, uv, Node 22 et corepack (`corepack enable`).

```bash
cp .env.example .env            # facultatif : les valeurs par défaut suffisent en local
docker compose up -d --build    # db :5432, api :8000, web :3000
open http://localhost:3000      # ou xdg-open
curl localhost:3000/api/health  # {"status":"ok","db":"ok"}
```

Développement avec rechargement à chaud (base dans Docker, le reste en local) :

```bash
docker compose up -d db
cd api && uv sync && uv run alembic upgrade head && uv run uvicorn app.main:app --reload
cd web && pnpm install && pnpm dev
```

## Tests et vérifications

```bash
scripts/check-slop.sh                                                     # anti-slop
cd api && uv run ruff check . && uv run ruff format --check . && uv run mypy app && uv run pytest -q
cd web && pnpm lint && pnpm typecheck && pnpm vitest run && pnpm build
docker compose up -d --build --wait && pnpm --dir web exec playwright test # bout en bout
```

Les tests de l'API utilisent la base `santa_test`, créée automatiquement sur le PostgreSQL de `docker compose`.

Après une modification de l'API : `pnpm --dir web gen:api` régénère `web/src/lib/api-types.ts` (la CI échoue s'il n'est pas à jour).

## Déploiement

Décrit en phase 6 de `TASKS.md` (VPS existant derrière Traefik, `santa.lucaszivan.app`).
