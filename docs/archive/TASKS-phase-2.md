# Phase 2 archivée (PR #2)

## Phase 2 : Comptes (branche `phase-2-comptes`) : 10 tâches

- [x] **2.1 Contrat comptes (pilote)** (b080052)
  - Résultat : migration `users` + `sessions` (section 11), schémas `User`, signatures R01–R07 qui renvoient 501, codes d'erreur, types web régénérés.
  - Fichiers : `api/alembic/versions/0002_accounts.py`, `api/app/models/{user,session}.py`, `api/app/schemas/auth.py`, `api/app/routers/{auth,me}.py` (signatures), `web/src/lib/api-types.ts`.
  - Tests : migration montée et descendue.
  - Fin : `uv run alembic upgrade head && uv run alembic downgrade base && uv run alembic upgrade head` vert.

- [x] **2.2 Sécurité de base** (95f2c68)
  - Fichiers : `api/app/core/security.py`, `api/app/tests/test_security.py`.
  - Comportement : Argon2id ; politique RG2 (≥ 10 caractères, zxcvbn ≥ 3, contexte = pseudo) ; jeton de 256 bits, SHA-256 en base, 30 jours fixes, session expirée supprimée à l'accès ; dépendance `current_user` (401 `NOT_AUTHENTICATED`) ; dépendance CSRF : méthode qui modifie sans `X-Requested-With` → 403 `CSRF_HEADER_MISSING` ; cookie `HttpOnly`, `SameSite=Lax`, `Secure` selon `COOKIE_SECURE`.
  - Tests : hash/vérif, mots de passe refusés, jeton expiré, en-tête CSRF absent.
  - Fin : `uv run pytest -q app/tests/test_security.py` vert.

- [x] **2.3 Service photos (RG3)** (ef95abf)
  - Fichiers : `api/app/services/avatars.py`, `api/app/tests/test_avatars.py`, fixtures d'images.
  - Comportement : contenu réel vérifié par Pillow (JPEG/PNG/WebP), 5 Mo max, bombe de décompression refusée, recadrage carré centré, 256 px et 64 px en WebP, EXIF supprimé, nom aléatoire, stockage dans `AVATAR_DIR`, suppression de l'ancien fichier ; erreurs `INVALID_IMAGE` ; fichiers servis en `/api/media/avatars/<nom>.webp`.
  - Tests : formats acceptés, faux PNG, 6 Mo, EXIF absent après conversion, tailles produites.
  - Fin : `uv run pytest -q app/tests/test_avatars.py` vert.

- [x] **2.4 Routes R01–R04** (d90a220)
  - Fichiers : `api/app/routers/auth.py`, `api/app/services/accounts.py`, `api/app/tests/test_auth.py`.
  - Comportement : inscription multipart (RG1, RG2, RG3) puis session ouverte ; `PSEUDO_TAKEN` insensible à la casse ; connexion avec message générique `BAD_CREDENTIALS` ; 5 essais par minute et par IP → 429 `RATE_LIMITED` ; déconnexion révoque la session ; `last_login_at` mis à jour.
  - Tests : cas nominaux, pseudo pris (casse), pseudo invalide, mot de passe faible, image invalide, limitation, cookie posé et effacé.
  - Fin : `uv run pytest -q app/tests/test_auth.py` vert.

- [x] **2.5 Routes R05–R07** (8b23e3a)
  - Fichiers : `api/app/routers/me.py`, `api/app/services/accounts.py` (fonctions `change_password`, `delete_account`), `api/app/tests/test_me.py`.
  - Comportement : changer la photo ; changer le mot de passe (ancien requis, nouvelle politique, autres sessions révoquées) ; suppression avec mot de passe : sessions et photo supprimées, pseudo anonymisé `deleted-<8 hex>`, `deleted_at` posé (la partie groupes de RG18 vient en 3.6).
  - Tests : chaque route, mauvais mot de passe, compte supprimé ne peut plus se connecter et son pseudo est libéré.
  - Fin : `uv run pytest -q app/tests/test_me.py` vert.

- [x] **2.6 Session côté web** (b080052)
  - Fichiers : `web/src/lib/session.ts`, `web/src/app/(app)/layout.tsx`, `web/src/lib/next-param.ts` et tests.
  - Comportement : `useMe()` (TanStack Query) ; garde des pages `(app)` → `/login?next=<chemin>` ; `next` accepté seulement s'il commence par `/` et pas `//` ; 401 en cours d'usage → retour à la connexion avec le message « session expirée ».
  - Tests : garde, `next` refusé (`//evil.com`, `https://…`), 401 global.
  - Fin : `pnpm vitest run src/lib` vert.

- [x] **2.7 Inscription S02** (024fcb3)
  - Fichiers : `web/src/app/(public)/register/page.tsx`, `web/src/components/auth/{RegisterForm,PasswordStrength,PhotoPicker,PhotoCropSheet}.tsx` et tests.
  - Comportement : pseudo, mot de passe avec œil et jauge, confirmation, photo ronde recadrée côté client ; erreurs serveur reliées au bon champ ; bouton en chargement ; redirection vers `next` ou `/groups`.
  - Tests : validations, jauge, pseudo pris affiché sur le champ, envoi unique.
  - Fin : `pnpm vitest run src/components/auth` vert.

- [x] **2.8 Connexion S03 et déconnexion** (929e890)
  - Fichiers : `web/src/app/(public)/login/page.tsx`, `web/src/components/auth/LoginForm.tsx` et tests.
  - Comportement : erreur d'identifiants générique, état « trop d'essais » sur 429, lien vers l'inscription en conservant `next`.
  - Tests : trois états de S03.
  - Fin : `pnpm vitest run src/components/auth/LoginForm` vert.

- [x] **2.9 Profil S14** (fa02335)
  - Fichiers : `web/src/app/(app)/settings/page.tsx`, `web/src/components/settings/*` et tests.
  - Comportement : avatar modifiable, pseudo en lecture seule, changement de mot de passe, déconnexion, suppression du compte dans une feuille avec mot de passe.
  - Tests : chaque action avec chargement, erreur et réussite.
  - Fin : `pnpm vitest run src/components/settings` vert.

- [x] **2.10 Bout en bout comptes** (41fac8a)
  - Fichiers : `web/tests/e2e/accounts.spec.ts`, `web/tests/e2e/helpers.ts`.
  - Comportement : inscription avec photo → déconnexion → connexion → changement de mot de passe → suppression du compte → connexion refusée.
  - Fin : `pnpm --dir web exec playwright test accounts` vert.

## Critères de fin de phase

### Phase 2
- [x] F01 Inscription (`test_auth`, `accounts.spec`)
- [x] F02 Connexion, déconnexion, 5 essais/minute (`test_auth`)
- [x] F03 Profil (`test_me`, `settings` unitaires)
- [x] F04 Suppression de compte, partie comptes (`test_me`, `accounts.spec`)
- [x] RG1, RG2, RG3 (`test_security`, `test_avatars`, `test_auth`)
