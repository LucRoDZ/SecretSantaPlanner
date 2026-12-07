# TASKS.md : suivi d'avancement

> Règles : une tâche = un commit ; coche avec le hash court ; vérification ciblée ; suite complète en clôture et en CI (`gh pr checks` après chaque push).
> Tâche bloquée : commande et erreur dans « Problèmes bloquants » ; si la suite en dépend, marqueur d'arrêt.
> Phase terminée : `STOP: validation requise` seul sur la dernière ligne. Tout terminé : `ALL DONE` seul sur la dernière ligne.
> Référentiel : `docs/cahier-des-charges.md` (IDs F, RG, S, R stables). Branche de base : `master`.

## Phase 5 : Finitions (branche `phase-5-finitions`) : 6 tâches

> Contrat, vagues, avancement : `docs/phase-5.md`.

- [x] **5.1 États et retours sur chaque action** (77c9c1e)
  - Fichiers : composants existants concernés, `docs/design-log.md` (checklist 19.6 par écran).
  - Comportement : chaque mutation a chargement, erreur précise (voix 19.3) et réussite (toast) ; aucun “Something went wrong”.
  - Tests : un test par mutation qui n'en avait pas.
  - Fin : checklist 19.6 cochée pour S01–S16 dans le journal, `pnpm vitest run` vert.

- [x] **5.2 PWA** (8556806)
  - Fichiers : `web/public/manifest.webmanifest`, icônes, `web/public/sw.js`, enregistrement dans `layout.tsx`.
  - Comportement : installable, page hors ligne simple, aucune réponse d'API mise en cache.
  - Tests : e2e : manifeste valide et service worker enregistré.
  - Fin : `pnpm --dir web exec playwright test pwa` vert.

- [x] **5.3 Accessibilité AA** (5bb154d)
  - Fichiers : `web/tests/e2e/a11y.spec.ts`, corrections ciblées.
  - Comportement : axe sur chaque écran en clair et en sombre, navigation clavier complète des parcours, focus visible, contraste des jetons vérifié par un test unitaire.
  - Fin : `pnpm --dir web exec playwright test a11y` sans violation.

- [x] **5.4 Confidentialité (RGPD)** (5403639)
  - Fichiers : `web/src/app/(public)/privacy/page.tsx`, lien depuis S01, S02 et S14.
  - Comportement : données collectées, durée, suppression en un geste, aucune adresse e-mail.
  - Fin : `pnpm vitest run` vert et page accessible sans compte.

- [x] **5.5 Bout en bout des cas d'erreur** (0b90bd7)
  - Fichiers : `web/tests/e2e/errors.spec.ts`.
  - Comportement : lien d'un groupe tiré, groupe plein (50 créés par l'API), lien invalide, limitation de connexion, double clic sur “Start the draw” (un seul tirage), session expirée.
  - Fin : `pnpm --dir web exec playwright test errors` vert.

- [x] **5.6 README et documentation d'exploitation** (4cad583)
  - Fichiers : `README.md`, `.env.example`.
  - Comportement : installation, lancement, tests, architecture, déploiement (renvoie à la phase 6).
  - Fin : un clone vierge suit le README jusqu'au `docker compose up` sans étape manquante.

## Phase 6 : Déploiement (branche `phase-6-deploiement`) : 5 tâches

- [ ] **6.1 Pile de production**
  - Fichiers : `deploy/compose.yml`, `deploy/.env.production.example`, ajustements des Dockerfile (utilisateur non root, système de fichiers en lecture seule si possible).
  - Comportement : projet `santa-planner` ; `santa-planner-db` sur un réseau interne seulement ; `santa-planner-api` et `santa-planner-web` sur `proxy` avec alias préfixés ; labels Traefik `Host(santa.lucaszivan.app)` (web) et `&& PathPrefix(/api)` (api), `websecure`, `secure-headers@file` ; aucun port publié ; volumes base et avatars ; `restart: unless-stopped` ; healthchecks ; uvicorn `--proxy-headers` avec IP de confiance limitée à Traefik (jamais `*`) ; test : un `X-Forwarded-For` forgé par le client ne contourne pas la limite de connexion (D32).
  - Fin : `docker compose -f deploy/compose.yml config` valide.

- [ ] **6.2 deploy.sh et sauvegardes**
  - Fichiers : `deploy/deploy.sh`, `scripts/backup.sh`, `scripts/restore-db.sh`.
  - Comportement : sauvegarde, `git pull` (ou ref donnée), build, relance, attente des healthchecks, retour arrière sur échec ; `pg_dump` compressé et archive des avatars, 7 conservés, dans `/opt/backups/santa-planner`.
  - Fin : `shellcheck deploy/*.sh scripts/*.sh` vert.

- [ ] **6.3 Test de fumée**
  - Fichiers : `scripts/smoke.sh`.
  - Comportement : `/api/health`, S01 en 200, lien invalide en 404, en-têtes de sécurité, cookie `Secure HttpOnly SameSite=Lax`.
  - Fin : `scripts/smoke.sh http://localhost:3000` vert en local.

- [ ] **6.4 Installation sur le VPS (pilote)**
  - Comportement : selon `/opt/README.md` : clone dans `/opt/apps/santa-planner`, stack `/opt/forge/stacks/santa-planner` avec `.env` en 600 (secrets générés sur le serveur), `docker compose up -d --build`, cron `/etc/cron.d/backup-santa-planner` à 02:50, carte Homepage, section ajoutée à `/opt/README.md`. Vérification préalable que rien d'autre n'est recréé (`docker ps` avant/après).
  - Fin : `curl -s https://santa.lucaszivan.app/api/health` renvoie `"ok"`.

- [ ] **6.5 Validation en production**
  - Comportement : `scripts/smoke.sh https://santa.lucaszivan.app`, puis `draw.spec.ts` contre la production avec `E2E_BASE_URL` (comptes de test supprimés à la fin), une sauvegarde lancée à la main et restaurée dans une base jetable.
  - Fin : les trois commandes passent ; résultat noté dans la PR.

## Critères de fin de phase

> Phase 1 : `docs/archive/TASKS-phase-1.md` (S01 en clair et sombre à valider par l'utilisateur : `docs/captures/`).
> Phase 2 : `docs/archive/TASKS-phase-2.md`.
> Phase 3 : `docs/archive/TASKS-phase-3.md`.
> Phase 4 : `docs/archive/TASKS-phase-4.md`.


### Phase 5
- [ ] Accessibilité AA (`a11y.spec`)
- [ ] PWA installable (`pwa.spec` ; installation sur un vrai téléphone à valider par l'utilisateur)
- [ ] Checklist 19.6 de chaque écran (journal de design)
- [ ] Fluidité 60 images par seconde et premier affichage sous 2 s en 4G (à valider par l'utilisateur)

### Phase 6
- [ ] Application en ligne en HTTPS sur santa.lucaszivan.app (6.4, `smoke.sh`)
- [ ] Parcours trois utilisateurs en production sans intervention manuelle (6.5)
- [ ] Sauvegarde quotidienne active et restauration testée (6.5)
- [ ] API sous 200 ms au 95e centile (à valider par l'utilisateur sur l'usage réel)

## Décisions prises
- D1 : branche de base `master` (pas `main`).
- D2 : la racine du dépôt joue le rôle de `santa-planner/` (section 10).
- D3 : pas de Figma ; le pilote est directeur artistique ; `docs/design-log.md` est la référence visuelle ; cahier mis à jour (1.1).
- D4 : hébergement sur le VPS existant derrière Traefik (Caddy retiré), domaine santa.lucaszivan.app, `deploy.sh` manuel, pas de déploiement automatique.
- D5 : Python par uv ; SQLAlchemy 2 synchrone + psycopg 3.
- D6 : tests API sur un vrai PostgreSQL 16 avec rollback par test.
- D7 : messages d'erreur de l'API en anglais (l'exemple en français de la section 12 est corrigé).
- D8 : photos servies par l'API sous `/api/media/avatars/`, volume hors du code.
- D9 : code d'invitation `token_urlsafe(9)`, 12 caractères, 72 bits.
- D10 : `COOKIE_SECURE` configurable (faux en développement et en e2e HTTP).
- D11 : F26 et R18 en phase 3 (la carte de la phase 4 en a besoin).
- D12 : l'administrateur ne peut pas quitter son groupe (`ADMIN_CANNOT_LEAVE`) ; F33 reste en V1.
- D13 : RG18, groupe tiré : l'administration passe au membre actif le plus ancien ; compte supprimé anonymisé `deleted-<8 hex>`, affiché « Deleted user ».
- D14 : annulation du tirage visible par tous grâce à `groups.draw_cancelled_at` ; bannière jusqu'à fermeture (localStorage).
- D15 : retour après connexion par `?next=`, chemins relatifs seulement.
- D16 : Next.js 15 fixé ; Node 22 ; pnpm par corepack.
- D17 : limitation de débit slowapi en mémoire (un processus API) ; IP réelle lue depuis Traefik seulement.
- D18 : détection des textes en dur par expression régulière, exception par commentaire `slop-allow`.
- D19 : page `/privacy` ajoutée (exigée par la section 14, absente de la section 7).
- D20 : un e2e par phase, pas seulement en phase 5.
- D21 : recadrage côté client, nouvelle validation et recadrage côté serveur.
- D22 : jauge `@zxcvbn-ts/core` côté client, décision par `zxcvbn` côté serveur.
- D23 : session de 30 jours fixes depuis la connexion.
- D24 : « membre le plus ancien » = plus petit `joined_at`.
- D25 : CSRF : sans `X-Requested-With`, 403 `CSRF_HEADER_MISSING`.
- D26 : la base de Metabase du VPS ne lit pas la base de Santa Planner (aucun ajout à `hidden.conf`).
- D27 : l'API ne fait confiance à `X-Forwarded-For` que depuis son proxy (`FORWARDED_ALLOW_IPS`, `*` en dev où l'API n'écoute que sur 127.0.0.1, réseau `proxy` en prod) ; la limitation par IP de 2.4 doit le vérifier par un test.
- D28 : erreurs HTTP de FastAPI : 401 → `NOT_AUTHENTICATED`, 403 → `FORBIDDEN` ; `HTTPException(status, {"code", "message"})` garde le code documenté.

- D29 : `AppError` porte `fields` ; `INVALID_PSEUDO` désigne le champ pseudo.
- D30 : limite de connexion configurable (`LOGIN_RATE_LIMIT`, 5/minute par défaut) ; le compose local et l'e2e la montent à 100/minute.
- D32 : l'API ne fait confiance à `X-Forwarded-For` que depuis un proxy désigné (web en dev, Traefik en prod) ; en prod `/api` passe par Traefik directement, qui ignore les en-têtes forwarded du client (à vérifier en 6.1/6.3).
- D31 : `.webp` déclaré à `mimetypes` (image slim sans `/etc/mime.types`).
- D33 : ce que voit l'appelant d'un groupe est décidé dans `app/services/group_views.py` seulement (code d'invitation à l'administrateur, aucune idée cadeau d'autrui).
- D34 : toute modification concurrente d'un groupe (jointure, retrait, tirage) passe par `access.lock_group` (`FOR UPDATE`, ligne rechargée).
- D35 : R18 et R19 dans `app/routers/members.py` ; `GroupDetail.opened_count` existe déjà (`None` jusqu'à la phase 4).
- D36 : R20–R22 dans `app/routers/draw.py` ; seul R22 lit `assignments`. Un compte supprimé reste dans un groupe tiré et le quitte à l'annulation (RG18 + RG15).
- D37 : la page du groupe ne bascule vers `/reveal` que sur un passage open → drawn observé ; sinon bouton « Open my gift » (pas de boucle avec Retour).

## Problèmes bloquants
