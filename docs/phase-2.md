# Phase 2 : Comptes

Branche `phase-2-comptes` (depuis `master` après fusion de la PR #1). Tâches 2.1 à 2.10 de `TASKS.md`.

## Avancement

| Vague | Cluster | Tâches | Par | Statut | Commits |
| --- | --- | --- | --- | --- | --- |
| 0 | Contrat | 2.1, 2.6 | pilote | fait | b080052 |
| 1 | A Sécurité et photos | 2.2, 2.3 | worker | fait | 95f2c68, ef95abf |
| 1 | C Inscription et connexion | 2.7, 2.8 | worker | fait | 024fcb3, 929e890 |
| 1 | D Profil | 2.9 | worker | fait | fa02335 |
| 2 | B Routes comptes | 2.4, 2.5 | worker | fait | d90a220, 8b23e3a, 8d09955 |
| 3 | E Bout en bout | 2.10 | pilote | fait | 41fac8a |

## Contrat (figé pour la phase)

### API
- Migration `api/alembic/versions/0002_accounts.py` : tables `users` et `sessions` (section 11 du cahier).
- Modèles : `app.models.User`, `app.models.UserSession` (importés par `app/models/__init__.py`).
- Schémas `app/schemas/auth.py` : `UserOut {id, pseudo, avatar_url}`, `LoginIn {pseudo, password}`, `PasswordChangeIn {current_password, new_password}`, `AccountDeleteIn {password}`.
- Routes (signatures dans `app/routers/auth.py` et `app/routers/me.py`, qui répondent 501 tant que 2.4 et 2.5 ne sont pas faites) :
  - R01 `POST /api/auth/register` (multipart `pseudo`, `password`, `avatar?`) → 201 `UserOut` + cookie ;
  - R02 `POST /api/auth/login` (JSON `LoginIn`) → 200 `UserOut` + cookie ;
  - R03 `POST /api/auth/logout` → 204 ;
  - R04 `GET /api/auth/me` → 200 `UserOut` ;
  - R05 `PUT /api/me/avatar` (multipart `avatar`) → 200 `UserOut` ;
  - R06 `PUT /api/me/password` (JSON `PasswordChangeIn`) → 204 ;
  - R07 `DELETE /api/me` (JSON `AccountDeleteIn`) → 204.
- Codes d'erreur : `PSEUDO_TAKEN` 409, `INVALID_PSEUDO` 422 (avec `fields`), `WEAK_PASSWORD` 422, `INVALID_IMAGE` 422, `BAD_CREDENTIALS` 401, `WRONG_PASSWORD` 401 (R06, R07), `NOT_AUTHENTICATED` 401, `CSRF_HEADER_MISSING` 403, `RATE_LIMITED` 429. Messages en anglais dans la voix 19.3 (cause + action).
- `app/core/security.py` : signatures figées (hash, politique, jetons, sessions, cookie `santa_session`, `current_user`/`CurrentUser`, `require_csrf`). Corps écrits en 2.2.
- `app/services/avatars.py` : `save_avatar(bytes) -> str`, `delete_avatar(name)`, `avatar_url(name)` ; fichiers `<name>.webp` et `<name>-64.webp` sous `settings.avatar_dir`, servis par `StaticFiles` sous `/api/media/avatars` (monté dans `main.py`).
- Tests : `conftest.py` met `settings.cookie_secure = False` et `settings.avatar_dir` dans un dossier temporaire.

### Web
- Dépendances installées : TanStack Query, react-hook-form, zod, @hookform/resolvers, @zxcvbn-ts (core, language-common, language-en), react-easy-crop.
- `src/components/layout/Providers.tsx` (dans `app/layout.tsx`) : QueryClient + ToastProvider ; tout 401 d'une requête ou mutation renvoie vers `/login?next=<ici>&expired=1`, sauf si `meta: { authRequired: false }` (connexion, inscription, `useMe`, déconnexion).
- `src/lib/session.ts` : `ME_QUERY_KEY = ["me"]`, `fetchMe()`, `useMe()` (null si personne n'est connecté), `useSetMe()` (à appeler après inscription, connexion, changement de photo), `useLogout()`.
- `src/lib/next-param.ts` : `safeNext(raw, fallback="/groups")`, `authUrl("/login" | "/register", next?, expired?)`.
- `src/lib/types.ts` : `User` (= `UserOut` généré).
- `src/app/(app)/layout.tsx` : garde des pages connectées. `src/app/(app)/groups/page.tsx` : page provisoire d'arrivée (remplacée en 3.7).
- Textes : clés `auth.*`, `register.*`, `password.*`, `login.*`, `settings.*`, `groups.placeholder*`, `common.deletedUser` déjà écrites dans `en.json`. Un worker peut AJOUTER des clés sous son préfixe (C : `register`, `login`, `password`, `auth` ; D : `settings`) mais ne modifie pas les existantes.
- Affichage des erreurs serveur : message de l'API tel quel ; rattachement au champ par le code (`PSEUDO_TAKEN`/`INVALID_PSEUDO` → pseudo, `WEAK_PASSWORD` → mot de passe, `INVALID_IMAGE` → photo, `WRONG_PASSWORD` → mot de passe actuel) ou par `fields`.

### Sélecteurs e2e à préserver
Champs trouvés par leur libellé (`auth.pseudoLabel`, `auth.passwordLabel`, `auth.passwordConfirmLabel`, `settings.*Label`), boutons par leur texte (`register.submit`, `login.submit`, `settings.logout`, `settings.deleteConfirm`). Pas de `data-testid`.

## Décisions de la phase
- P2.1 : la couche de session web (tâche 2.6) fait partie du contrat, écrite par le pilote : C et D en dépendent.
- P2.2 : `/groups` provisoire pour avoir où arriver après connexion avant la phase 3.
- P2.3 : le bouton de confirmation du mot de passe est vérifié côté client seulement ; l'API reçoit `pseudo` et `password`.
- P2.4 : titre de S03 « Log in to your Secret Santas » plutôt que « Welcome back » (proche des formules interdites en 19.3).
- P2.5 : B lancé dès la fusion de A, sans attendre C et D (fichiers disjoints).
- P2.6 : l'e2e a révélé deux défauts corrigés par le pilote : type MIME des avatars (85932e4), limite de connexion atteinte par les relances e2e (f3f1f8e).
- P2.7 : revue de clôture : 4 importants (redirection ouverte via next, X-Forwarded-For de confiance pour tous, erreurs serveur non annoncées, erreur photo non reliée) et 2 nits, corrigés en 8c941f2.
