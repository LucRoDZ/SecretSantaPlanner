# Phase 6 archivée (PR #6)

## Phase 6 : Déploiement (branche `phase-6-deploiement`) : 5 tâches

- [x] **6.1 Pile de production** (47b7eaa)
  - Fichiers : `deploy/compose.yml`, `deploy/.env.production.example`, ajustements des Dockerfile (utilisateur non root, système de fichiers en lecture seule si possible).
  - Comportement : projet `santa-planner` ; `santa-planner-db` sur un réseau interne seulement ; `santa-planner-api` et `santa-planner-web` sur `proxy` avec alias préfixés ; labels Traefik `Host(santa.lucaszivan.app)` (web) et `&& PathPrefix(/api)` (api), `websecure`, `secure-headers@file` ; aucun port publié ; volumes base et avatars ; `restart: unless-stopped` ; healthchecks ; uvicorn `--proxy-headers` avec IP de confiance limitée à Traefik (jamais `*`) ; test : un `X-Forwarded-For` forgé par le client ne contourne pas la limite de connexion (D32).
  - Fin : `docker compose -f deploy/compose.yml config` valide.

- [x] **6.2 deploy.sh et sauvegardes** (d9d6f36)
  - Fichiers : `deploy/deploy.sh`, `scripts/backup.sh`, `scripts/restore-db.sh`.
  - Comportement : sauvegarde, `git pull` (ou ref donnée), build, relance, attente des healthchecks, retour arrière sur échec ; `pg_dump` compressé et archive des avatars, 7 conservés, dans `/opt/backups/santa-planner`.
  - Fin : `shellcheck deploy/*.sh scripts/*.sh` vert.

- [x] **6.3 Test de fumée** (951fed5)
  - Fichiers : `scripts/smoke.sh`.
  - Comportement : `/api/health`, S01 en 200, lien invalide en 404, en-têtes de sécurité, cookie `Secure HttpOnly SameSite=Lax`.
  - Fin : `scripts/smoke.sh http://localhost:3000` vert en local.

- [x] **6.4 Installation sur le VPS (pilote)** (512d826)
  - Comportement : selon `/opt/README.md` : clone dans `/opt/apps/santa-planner`, stack `/opt/forge/stacks/santa-planner` avec `.env` en 600 (secrets générés sur le serveur), `docker compose up -d --build`, cron `/etc/cron.d/backup-santa-planner` à 02:50, carte Homepage, section ajoutée à `/opt/README.md`. Vérification préalable que rien d'autre n'est recréé (`docker ps` avant/après).
  - Fin : `curl -s https://santa.lucaszivan.app/api/health` renvoie `"ok"`.

- [x] **6.5 Validation en production** (512d826)
  - Comportement : `scripts/smoke.sh https://santa.lucaszivan.app`, puis `draw.spec.ts` contre la production avec `E2E_BASE_URL` (comptes de test supprimés à la fin), une sauvegarde lancée à la main et restaurée dans une base jetable.
  - Fin : les trois commandes passent ; résultat noté dans la PR.

## Critères de fin de phase

> Phase 1 : `docs/archive/TASKS-phase-1.md` (S01 en clair et sombre à valider par l'utilisateur : `docs/captures/`).
> Phase 2 : `docs/archive/TASKS-phase-2.md`.
> Phase 3 : `docs/archive/TASKS-phase-3.md`.
> Phase 4 : `docs/archive/TASKS-phase-4.md`.
> Phase 5 : `docs/archive/TASKS-phase-5.md` (à valider par l'utilisateur : PWA sur téléphone, fluidité et 4G, captures 19.6).


### Phase 6
- [x] Application en ligne en HTTPS sur santa.lucaszivan.app (6.4, `smoke.sh`)
- [x] Parcours trois utilisateurs en production sans intervention manuelle (6.5)
- [x] Sauvegarde quotidienne active et restauration testée (6.5)
- [ ] API sous 200 ms au 95e centile (à valider par l'utilisateur sur l'usage réel)

> À valider par l'utilisateur : PWA sur téléphone, fluidité et 4G, captures 19.6 (phase 5) ; API sous 200 ms au 95e centile sur l'usage réel.
