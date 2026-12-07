# TASKS.md : suivi d'avancement

> Règles : une tâche = un commit ; coche avec le hash court ; vérification ciblée ; suite complète en clôture et en CI (`gh pr checks` après chaque push).
> Tâche bloquée : commande et erreur dans « Problèmes bloquants » ; si la suite en dépend, marqueur d'arrêt.
> Phase terminée : `STOP: validation requise` seul sur la dernière ligne. Tout terminé : `ALL DONE` seul sur la dernière ligne.
> Référentiel : `docs/cahier-des-charges.md` (IDs F, RG, S, R stables). Branche de base : `master`.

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

## Phase 2 : Comptes (branche `phase-2-comptes`) : 10 tâches

- [ ] **2.1 Contrat comptes (pilote)**
  - Résultat : migration `users` + `sessions` (section 11), schémas `User`, signatures R01–R07 qui renvoient 501, codes d'erreur, types web régénérés.
  - Fichiers : `api/alembic/versions/0002_accounts.py`, `api/app/models/{user,session}.py`, `api/app/schemas/auth.py`, `api/app/routers/{auth,me}.py` (signatures), `web/src/lib/api-types.ts`.
  - Tests : migration montée et descendue.
  - Fin : `uv run alembic upgrade head && uv run alembic downgrade base && uv run alembic upgrade head` vert.

- [ ] **2.2 Sécurité de base**
  - Fichiers : `api/app/core/security.py`, `api/app/tests/test_security.py`.
  - Comportement : Argon2id ; politique RG2 (≥ 10 caractères, zxcvbn ≥ 3, contexte = pseudo) ; jeton de 256 bits, SHA-256 en base, 30 jours fixes, session expirée supprimée à l'accès ; dépendance `current_user` (401 `NOT_AUTHENTICATED`) ; dépendance CSRF : méthode qui modifie sans `X-Requested-With` → 403 `CSRF_HEADER_MISSING` ; cookie `HttpOnly`, `SameSite=Lax`, `Secure` selon `COOKIE_SECURE`.
  - Tests : hash/vérif, mots de passe refusés, jeton expiré, en-tête CSRF absent.
  - Fin : `uv run pytest -q app/tests/test_security.py` vert.

- [ ] **2.3 Service photos (RG3)**
  - Fichiers : `api/app/services/avatars.py`, `api/app/tests/test_avatars.py`, fixtures d'images.
  - Comportement : contenu réel vérifié par Pillow (JPEG/PNG/WebP), 5 Mo max, bombe de décompression refusée, recadrage carré centré, 256 px et 64 px en WebP, EXIF supprimé, nom aléatoire, stockage dans `AVATAR_DIR`, suppression de l'ancien fichier ; erreurs `INVALID_IMAGE` ; fichiers servis en `/api/media/avatars/<nom>.webp`.
  - Tests : formats acceptés, faux PNG, 6 Mo, EXIF absent après conversion, tailles produites.
  - Fin : `uv run pytest -q app/tests/test_avatars.py` vert.

- [ ] **2.4 Routes R01–R04**
  - Fichiers : `api/app/routers/auth.py`, `api/app/services/accounts.py`, `api/app/tests/test_auth.py`.
  - Comportement : inscription multipart (RG1, RG2, RG3) puis session ouverte ; `PSEUDO_TAKEN` insensible à la casse ; connexion avec message générique `BAD_CREDENTIALS` ; 5 essais par minute et par IP → 429 `RATE_LIMITED` ; déconnexion révoque la session ; `last_login_at` mis à jour.
  - Tests : cas nominaux, pseudo pris (casse), pseudo invalide, mot de passe faible, image invalide, limitation, cookie posé et effacé.
  - Fin : `uv run pytest -q app/tests/test_auth.py` vert.

- [ ] **2.5 Routes R05–R07**
  - Fichiers : `api/app/routers/me.py`, `api/app/services/accounts.py` (fonctions `change_password`, `delete_account`), `api/app/tests/test_me.py`.
  - Comportement : changer la photo ; changer le mot de passe (ancien requis, nouvelle politique, autres sessions révoquées) ; suppression avec mot de passe : sessions et photo supprimées, pseudo anonymisé `deleted-<8 hex>`, `deleted_at` posé (la partie groupes de RG18 vient en 3.6).
  - Tests : chaque route, mauvais mot de passe, compte supprimé ne peut plus se connecter et son pseudo est libéré.
  - Fin : `uv run pytest -q app/tests/test_me.py` vert.

- [ ] **2.6 Session côté web**
  - Fichiers : `web/src/lib/session.ts`, `web/src/app/(app)/layout.tsx`, `web/src/lib/next-param.ts` et tests.
  - Comportement : `useMe()` (TanStack Query) ; garde des pages `(app)` → `/login?next=<chemin>` ; `next` accepté seulement s'il commence par `/` et pas `//` ; 401 en cours d'usage → retour à la connexion avec le message « session expirée ».
  - Tests : garde, `next` refusé (`//evil.com`, `https://…`), 401 global.
  - Fin : `pnpm vitest run src/lib` vert.

- [ ] **2.7 Inscription S02**
  - Fichiers : `web/src/app/(public)/register/page.tsx`, `web/src/components/auth/{RegisterForm,PasswordStrength,PhotoPicker,PhotoCropSheet}.tsx` et tests.
  - Comportement : pseudo, mot de passe avec œil et jauge, confirmation, photo ronde recadrée côté client ; erreurs serveur reliées au bon champ ; bouton en chargement ; redirection vers `next` ou `/groups`.
  - Tests : validations, jauge, pseudo pris affiché sur le champ, envoi unique.
  - Fin : `pnpm vitest run src/components/auth` vert.

- [ ] **2.8 Connexion S03 et déconnexion**
  - Fichiers : `web/src/app/(public)/login/page.tsx`, `web/src/components/auth/LoginForm.tsx` et tests.
  - Comportement : erreur d'identifiants générique, état « trop d'essais » sur 429, lien vers l'inscription en conservant `next`.
  - Tests : trois états de S03.
  - Fin : `pnpm vitest run src/components/auth/LoginForm` vert.

- [ ] **2.9 Profil S14**
  - Fichiers : `web/src/app/(app)/settings/page.tsx`, `web/src/components/settings/*` et tests.
  - Comportement : avatar modifiable, pseudo en lecture seule, changement de mot de passe, déconnexion, suppression du compte dans une feuille avec mot de passe.
  - Tests : chaque action avec chargement, erreur et réussite.
  - Fin : `pnpm vitest run src/components/settings` vert.

- [ ] **2.10 Bout en bout comptes**
  - Fichiers : `web/tests/e2e/accounts.spec.ts`, `web/tests/e2e/helpers.ts`.
  - Comportement : inscription avec photo → déconnexion → connexion → changement de mot de passe → suppression du compte → connexion refusée.
  - Fin : `pnpm --dir web exec playwright test accounts` vert.

## Phase 3 : Groupes et invitations (branche `phase-3-groupes`) : 12 tâches

- [ ] **3.1 Contrat groupes (pilote)**
  - Résultat : migration `groups` (avec `draw_cancelled_at`, contrainte de thème) et `group_members` ; schémas `GroupSummary`, `GroupDetail` (avec `draw_cancelled_at`), `InvitePreview`, `Member`, `MemberUpdate` ; signatures R10–R19 ; codes d'erreur ; types web régénérés ; clés `en.json` des écrans S04–S08, S13, S15, S16.
  - Fichiers : `api/alembic/versions/0003_groups.py`, `api/app/models/{group,member}.py`, `api/app/schemas/{group,member}.py`, `api/app/routers/{groups,invites}.py` (signatures), `web/src/lib/api-types.ts`, `web/src/messages/en.json`.
  - Fin : migration montée/descendue ; `pnpm gen:api` sans dérive.

- [ ] **3.2 Codes d'invitation et contrôle d'accès**
  - Fichiers : `api/app/services/invites.py`, `api/app/services/access.py`, tests.
  - Comportement : code `secrets.token_urlsafe(9)` (12 caractères, 72 bits) avec nouvel essai en cas de collision ; `get_group_as_member` et `get_group_as_admin` → 404 `GROUP_NOT_FOUND` si l'utilisateur n'est pas membre (RG20), 403 `ADMIN_ONLY` pour un membre non administrateur.
  - Tests : entropie et alphabet du code, 404 pour un non-membre, 403 pour un membre.
  - Fin : `uv run pytest -q app/tests/test_invites_service.py app/tests/test_access.py` vert.

- [ ] **3.3 Routes R10–R15**
  - Fichiers : `api/app/routers/groups.py`, `api/app/services/groups.py`, `api/app/tests/test_groups.py`.
  - Comportement : création (F10, RG6, RG16, RG19 → `TOO_MANY_GROUPS`) ; liste avec 5 avatars au plus ; détail (`invite_code` pour l'administrateur seulement, idées cadeaux des autres jamais exposées, membres supprimés affichés « Deleted user ») ; modification (F15 : après tirage seuls nom et message, sinon `GROUP_LOCKED`) ; suppression ; régénération du code.
  - Tests : chaque route, chaque droit (non-membre 404, membre 403), validations des champs.
  - Fin : `uv run pytest -q app/tests/test_groups.py` vert.

- [ ] **3.4 Routes R16–R17**
  - Fichiers : `api/app/routers/invites.py`, `api/app/tests/test_invites.py`.
  - Comportement : aperçu public limité à F12 ; jointure avec nom affiché 2–30 ; refus `ALREADY_MEMBER`, `GROUP_DRAWN` (RG9), `GROUP_FULL` (50, RG7), `INVITE_INVALID` (ancien code régénéré) ; 20 jointures par minute et par IP.
  - Tests : chaque refus, ancien code invalide, limitation.
  - Fin : `uv run pytest -q app/tests/test_invites.py` vert.

- [ ] **3.5 Routes R18–R19**
  - Fichiers : `api/app/routers/groups.py` (handlers membres), `api/app/services/members.py`, `api/app/tests/test_members.py`.
  - Comportement : modifier son nom affiché et ses idées (≤ 1 000) ; retirer un membre ou quitter (RG14 : `GROUP_DRAWN`) ; l'administrateur ne peut pas quitter (`ADMIN_CANNOT_LEAVE`).
  - Tests : chaque cas, un membre ne peut pas retirer un autre membre.
  - Fin : `uv run pytest -q app/tests/test_members.py` vert.

- [ ] **3.6 RG18 complète : suppression de compte et groupes**
  - Fichiers : `api/app/services/accounts.py` (`delete_account`), `api/app/tests/test_account_deletion.py`.
  - Comportement : groupes `open` → membre retiré ; s'il est administrateur, l'administration passe au membre actif le plus ancien, ou le groupe est supprimé s'il est seul ; groupes `drawn` → il reste « Deleted user » et l'administration est transférée de la même façon.
  - Tests : les quatre cas.
  - Fin : `uv run pytest -q app/tests/test_account_deletion.py` vert.

- [ ] **3.7 Mes Secret Santa S04**
  - Fichiers : `web/src/app/(app)/groups/page.tsx`, `web/src/components/group/{GroupCard,GroupList,EmptyGroups}.tsx` et tests.
  - Comportement : cartes (nom, pile d'avatars, badge, budget, date « Dec 24 »), bouton “+”, état vide illustré, chargement squelette sans animation décorative.
  - Tests : vide, un, plusieurs, chargement.
  - Fin : `pnpm vitest run src/components/group/GroupCard src/components/group/GroupList` vert.

- [ ] **3.8 Création S05**
  - Fichiers : `web/src/app/(app)/groups/new/page.tsx`, `web/src/components/group/{GroupForm,BudgetField,ThemePicker}.tsx` et tests.
  - Comportement : nom, budget (curseur + champ, 1–1 000 ou vide), date, message 280, thème en 3 pastilles ; erreurs par champ ; redirection vers la salle d'attente.
  - Tests : validations, budget vide, thème choisi envoyé.
  - Fin : `pnpm vitest run src/components/group/GroupForm` vert.

- [ ] **3.9 Salle d'attente S06/S06b**
  - Fichiers : `web/src/app/(app)/groups/[id]/page.tsx`, `web/src/components/group/{WaitingRoom,ParticipantList,ParticipantRow,InviteShare,WishlistCard}.tsx` et tests.
  - Comportement : informations, participants avec badge administrateur, polling 5 s et rafraîchissement au retour sur l'onglet (F14) ; “Invite” copie ou partage (Web Share API) ; carte “My gift ideas” éditable (F26) ; état « seul » dans la voix 19.3.
  - Tests : liste, copie du lien, édition des idées, polling (faux timers).
  - Fin : `pnpm vitest run src/components/group/ParticipantList src/components/group/WishlistCard src/components/group/InviteShare` vert.

- [ ] **3.10 Actions d'administration S13 et S16**
  - Fichiers : `web/src/app/(app)/groups/[id]/settings/page.tsx`, `web/src/components/group/{AdminMenu,RemoveMemberSheet,RegenerateLinkSheet,LeaveGroupSheet,DeleteGroupSheet}.tsx` et tests.
  - Comportement : modification (champs verrouillés après tirage), régénération avec confirmation, retrait d'un participant, quitter (membre), suppression par saisie du nom.
  - Tests : chaque feuille (confirmation, chargement, erreur).
  - Fin : `pnpm vitest run src/components/group` vert.

- [ ] **3.11 Jointure S08 et erreurs S15**
  - Fichiers : `web/src/app/(public)/join/[code]/page.tsx`, `web/src/components/join/*`, `web/src/app/not-found.tsx`, `web/src/app/error.tsx`, `web/src/components/errors/*` et tests.
  - Comportement : aperçu ; visiteur → boutons de compte avec `next=/join/<code>` ; connecté → nom affiché prérempli et “Join” ; états déjà membre (lien vers le groupe), tiré, plein, lien invalide ; erreurs réseau et 404.
  - Tests : les six états de S08.
  - Fin : `pnpm vitest run src/components/join` vert.

- [ ] **3.12 Bout en bout groupes**
  - Fichiers : `web/tests/e2e/groups.spec.ts`.
  - Comportement : A crée un groupe ; B s'inscrit depuis le lien et revient sur le lien ; C rejoint ; B quitte puis rejoint ; A retire C ; A régénère le lien et l'ancien est refusé ; un non-membre reçoit 404 sur l'URL du groupe.
  - Fin : `pnpm --dir web exec playwright test groups` vert.

## Phase 4 : Tirage et révélation (branche `phase-4-tirage`) : 9 tâches

- [ ] **4.1 Contrat tirage (pilote)**
  - Résultat : migration `assignments` (section 11) ; schéma `Reveal` ; `opened_count` dans `GroupDetail` ; signatures R20–R22 ; types et clés `en.json` de S07, S09–S12.
  - Fichiers : `api/alembic/versions/0004_assignments.py`, `api/app/models/assignment.py`, `api/app/schemas/reveal.py`, `api/app/routers/groups.py` (signatures), `web/src/lib/api-types.ts`, `web/src/messages/en.json`.
  - Fin : migration montée/descendue ; `pnpm gen:api` sans dérive.

- [ ] **4.2 Algorithme et contraintes**
  - Fichiers : `api/app/services/draw.py` (`draw_cycle`), `api/app/tests/{test_draw_cycle,test_assignment_constraints}.py`.
  - Comportement : section 13.
  - Tests : 1 000 tirages de 3 à 50 membres (cycle unique, aucun auto-tirage, chacun tiré une fois) ; moins de 3 → exception ; en base, auto-tirage et bénéficiaire en double refusés.
  - Fin : `uv run pytest -q app/tests/test_draw_cycle.py app/tests/test_assignment_constraints.py` vert.

- [ ] **4.3 Lancer et annuler (R20, R21)**
  - Fichiers : `api/app/services/draw.py` (`launch_draw`, `cancel_draw`), `api/app/routers/groups.py` (handlers), `api/app/tests/test_draw_routes.py`.
  - Comportement : transaction, `SELECT … FOR UPDATE`, `NOT_ENOUGH_MEMBERS`, `GROUP_DRAWN` ; annulation : paires supprimées, `opened_at` remis à zéro, statut `open`, `draw_cancelled_at` posé (RG15) ; `GROUP_NOT_DRAWN`.
  - Tests : droits, deux lancements simultanés (un seul réussit), annulation puis nouveau tirage.
  - Fin : `uv run pytest -q app/tests/test_draw_routes.py` vert.

- [ ] **4.4 Révélation R22 et confidentialité**
  - Fichiers : `api/app/routers/groups.py` (handler reveal), `api/app/tests/{test_reveal,test_privacy}.py`.
  - Comportement : renvoie seulement le bénéficiaire de l'appelant, ses idées et le budget ; `opened_at` posé une fois (idempotent) ; `opened_count` pour l'administrateur seulement.
  - Tests : `test_privacy` appelle chaque route GET et POST de groupe en tant que chaque membre (administrateur compris) et vérifie qu'aucune réponse ne contient le bénéficiaire d'un autre ni les idées d'un non-bénéficiaire (RG12, RG13, RG17).
  - Fin : `uv run pytest -q app/tests/test_reveal.py app/tests/test_privacy.py` vert.

- [ ] **4.5 Cadeau fermé S09**
  - Fichiers : `web/src/components/reveal/{GiftScene,Snow,GiftBox}.tsx`, tests.
  - Comportement : plein écran, dégradé vers le rouge sombre du thème (seul dégradé autorisé), neige CSS légère, oscillation de 2°, “Tap to open” ; activable au clavier ; `prefers-reduced-motion` coupe neige et oscillation.
  - Tests : rendu, mouvement réduit, activation clavier.
  - Fin : `pnpm vitest run src/components/reveal/GiftScene` vert.

- [ ] **4.6 Ouverture S10 et carte S11**
  - Fichiers : `web/src/components/reveal/{GiftOpening,DrawCard}.tsx`, tests.
  - Comportement : couvercle, confettis rouge/blanc/argent, flash chaud, carte retournée en 1,2 s ; carte : photo, nom (serif), “You're giving a gift to…”, budget, idées ou état sans idées, “Got it” ; mouvement réduit = fondu simple.
  - Tests : avec/sans photo, avec/sans idées, mouvement réduit sans confettis.
  - Fin : `pnpm vitest run src/components/reveal` vert.

- [ ] **4.7 Page de révélation**
  - Fichiers : `web/src/app/(app)/groups/[id]/reveal/page.tsx`, tests.
  - Comportement : appelle R22 à l'ouverture ; si déjà ouvert, montre directement la carte ; “Got it” revient au groupe.
  - Tests : premier passage, retour.
  - Fin : `pnpm vitest run src/app` vert.

- [ ] **4.8 Tirage et après tirage S07, S12, F21**
  - Fichiers : `web/src/components/group/{StartDrawButton,DrawConfirmSheet,DrawStatus,OpenProgress,CancelDrawSheet,DrawCancelledBanner}.tsx`, `web/src/components/group/WaitingRoom.tsx`, tests.
  - Comportement : bouton “Start the draw” inactif sous 3 avec explication ; confirmation ; tous les écrans ouverts basculent en moins de 6 s quand le statut passe à `drawn` (transition 8.6) ; S12 : “See my draw again”, progression administrateur “5 of 8 have opened”, annulation discrète ; bannière “The draw was cancelled” jusqu'à fermeture.
  - Tests : inactif sous 3, bascule sur changement de statut, progression, bannière.
  - Fin : `pnpm vitest run src/components/group` vert.

- [ ] **4.9 Bout en bout complet (critère de la section 15)**
  - Fichiers : `web/tests/e2e/draw.spec.ts`.
  - Comportement : trois utilisateurs : inscription, création, jointures par lien, tirage, bascule sans rechargement, ouverture des trois cadeaux, chacun a un bénéficiaire différent et pas lui-même ; puis annulation et nouveau tirage.
  - Fin : `pnpm --dir web exec playwright test draw` vert.

## Phase 5 : Finitions (branche `phase-5-finitions`) : 6 tâches

- [ ] **5.1 États et retours sur chaque action**
  - Fichiers : composants existants concernés, `docs/design-log.md` (checklist 19.6 par écran).
  - Comportement : chaque mutation a chargement, erreur précise (voix 19.3) et réussite (toast) ; aucun “Something went wrong”.
  - Tests : un test par mutation qui n'en avait pas.
  - Fin : checklist 19.6 cochée pour S01–S16 dans le journal, `pnpm vitest run` vert.

- [ ] **5.2 PWA**
  - Fichiers : `web/public/manifest.webmanifest`, icônes, `web/public/sw.js`, enregistrement dans `layout.tsx`.
  - Comportement : installable, page hors ligne simple, aucune réponse d'API mise en cache.
  - Tests : e2e : manifeste valide et service worker enregistré.
  - Fin : `pnpm --dir web exec playwright test pwa` vert.

- [ ] **5.3 Accessibilité AA**
  - Fichiers : `web/tests/e2e/a11y.spec.ts`, corrections ciblées.
  - Comportement : axe sur chaque écran en clair et en sombre, navigation clavier complète des parcours, focus visible, contraste des jetons vérifié par un test unitaire.
  - Fin : `pnpm --dir web exec playwright test a11y` sans violation.

- [ ] **5.4 Confidentialité (RGPD)**
  - Fichiers : `web/src/app/(public)/privacy/page.tsx`, lien depuis S01, S02 et S14.
  - Comportement : données collectées, durée, suppression en un geste, aucune adresse e-mail.
  - Fin : `pnpm vitest run` vert et page accessible sans compte.

- [ ] **5.5 Bout en bout des cas d'erreur**
  - Fichiers : `web/tests/e2e/errors.spec.ts`.
  - Comportement : lien d'un groupe tiré, groupe plein (50 créés par l'API), lien invalide, limitation de connexion, double clic sur “Start the draw” (un seul tirage), session expirée.
  - Fin : `pnpm --dir web exec playwright test errors` vert.

- [ ] **5.6 README et documentation d'exploitation**
  - Fichiers : `README.md`, `.env.example`.
  - Comportement : installation, lancement, tests, architecture, déploiement (renvoie à la phase 6).
  - Fin : un clone vierge suit le README jusqu'au `docker compose up` sans étape manquante.

## Phase 6 : Déploiement (branche `phase-6-deploiement`) : 5 tâches

- [ ] **6.1 Pile de production**
  - Fichiers : `deploy/compose.yml`, `deploy/.env.production.example`, ajustements des Dockerfile (utilisateur non root, système de fichiers en lecture seule si possible).
  - Comportement : projet `santa-planner` ; `santa-planner-db` sur un réseau interne seulement ; `santa-planner-api` et `santa-planner-web` sur `proxy` avec alias préfixés ; labels Traefik `Host(santa.lucaszivan.app)` (web) et `&& PathPrefix(/api)` (api), `websecure`, `secure-headers@file` ; aucun port publié ; volumes base et avatars ; `restart: unless-stopped` ; healthchecks ; uvicorn `--proxy-headers` avec IP de confiance limitée au réseau `proxy`.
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

### Phase 1
- [ ] CI verte sur la PR, jobs slop, api, web, contract, e2e (1.10)
- [ ] `/api/health` et format d'erreur unique (1.2, `test_health`, `test_errors`)
- [ ] Palette, thèmes et polices de la section 8 en place, S01 en clair et sombre (1.3, 1.6, à valider par l'utilisateur à l'œil)
- [ ] `scripts/check-slop.sh` en CI (1.7)

### Phase 2
- [ ] F01 Inscription (`test_auth`, `accounts.spec`)
- [ ] F02 Connexion, déconnexion, 5 essais/minute (`test_auth`)
- [ ] F03 Profil (`test_me`, `settings` unitaires)
- [ ] F04 Suppression de compte, partie comptes (`test_me`, `accounts.spec`)
- [ ] RG1, RG2, RG3 (`test_security`, `test_avatars`, `test_auth`)

### Phase 3
- [ ] F10 à F19 (`test_groups`, `test_invites`, `test_members`, `groups.spec`)
- [ ] F26 Idées cadeaux (`test_members`, `WishlistCard`)
- [ ] RG5 à RG9, RG14, RG16, RG18 à RG20 (`test_access`, `test_account_deletion`, `test_invites`)

### Phase 4
- [ ] F20 à F25 (`test_draw_routes`, `test_reveal`, `draw.spec`)
- [ ] RG10 à RG13, RG15, RG17 (`test_draw_cycle`, `test_assignment_constraints`, `test_privacy`)
- [ ] Parcours trois utilisateurs de la section 15 (`draw.spec`)
- [ ] Bascule en moins de 6 secondes (`draw.spec`, attente bornée à 6 s)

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

## Problèmes bloquants
