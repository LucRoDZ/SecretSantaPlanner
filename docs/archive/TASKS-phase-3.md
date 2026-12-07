# Phase 3 archivée (PR #3)

## Phase 3 : Groupes et invitations (branche `phase-3-groupes`) : 12 tâches

> Contrat, vagues, avancement : `docs/phase-3.md`.

- [x] **3.1 Contrat groupes (pilote)** (ecdc0bc)
  - Résultat : migration `groups` (avec `draw_cancelled_at`, contrainte de thème) et `group_members` ; schémas `GroupSummary`, `GroupDetail` (avec `draw_cancelled_at`), `InvitePreview`, `Member`, `MemberUpdate` ; signatures R10–R19 ; codes d'erreur ; types web régénérés ; clés `en.json` des écrans S04–S08, S13, S15, S16.
  - Fichiers : `api/alembic/versions/0003_groups.py`, `api/app/models/{group,member}.py`, `api/app/schemas/{group,member}.py`, `api/app/routers/{groups,invites}.py` (signatures), `web/src/lib/api-types.ts`, `web/src/messages/en.json`.
  - Fin : migration montée/descendue ; `pnpm gen:api` sans dérive.

- [x] **3.2 Codes d'invitation et contrôle d'accès** (2d72523)
  - Fichiers : `api/app/services/invites.py`, `api/app/services/access.py`, tests.
  - Comportement : code `secrets.token_urlsafe(9)` (12 caractères, 72 bits) avec nouvel essai en cas de collision ; `get_group_as_member` et `get_group_as_admin` → 404 `GROUP_NOT_FOUND` si l'utilisateur n'est pas membre (RG20), 403 `ADMIN_ONLY` pour un membre non administrateur.
  - Tests : entropie et alphabet du code, 404 pour un non-membre, 403 pour un membre.
  - Fin : `uv run pytest -q app/tests/test_invites_service.py app/tests/test_access.py` vert.

- [x] **3.3 Routes R10–R15** (ee568b9)
  - Fichiers : `api/app/routers/groups.py`, `api/app/services/groups.py`, `api/app/tests/test_groups.py`.
  - Comportement : création (F10, RG6, RG16, RG19 → `TOO_MANY_GROUPS`) ; liste avec 5 avatars au plus ; détail (`invite_code` pour l'administrateur seulement, idées cadeaux des autres jamais exposées, membres supprimés affichés « Deleted user ») ; modification (F15 : après tirage seuls nom et message, sinon `GROUP_LOCKED`) ; suppression ; régénération du code.
  - Tests : chaque route, chaque droit (non-membre 404, membre 403), validations des champs.
  - Fin : `uv run pytest -q app/tests/test_groups.py` vert.

- [x] **3.4 Routes R16–R17** (6dfedd3)
  - Fichiers : `api/app/routers/invites.py`, `api/app/tests/test_invites.py`.
  - Comportement : aperçu public limité à F12 ; jointure avec nom affiché 2–30 ; refus `ALREADY_MEMBER`, `GROUP_DRAWN` (RG9), `GROUP_FULL` (50, RG7), `INVITE_INVALID` (ancien code régénéré) ; 20 jointures par minute et par IP.
  - Tests : chaque refus, ancien code invalide, limitation.
  - Fin : `uv run pytest -q app/tests/test_invites.py` vert.

- [x] **3.5 Routes R18–R19** (f99e873)
  - Fichiers : `api/app/routers/groups.py` (handlers membres), `api/app/services/members.py`, `api/app/tests/test_members.py`.
  - Comportement : modifier son nom affiché et ses idées (≤ 1 000) ; retirer un membre ou quitter (RG14 : `GROUP_DRAWN`) ; l'administrateur ne peut pas quitter (`ADMIN_CANNOT_LEAVE`).
  - Tests : chaque cas, un membre ne peut pas retirer un autre membre.
  - Fin : `uv run pytest -q app/tests/test_members.py` vert.

- [x] **3.6 RG18 complète : suppression de compte et groupes** (d957926)
  - Fichiers : `api/app/services/accounts.py` (`delete_account`), `api/app/tests/test_account_deletion.py`.
  - Comportement : groupes `open` → membre retiré ; s'il est administrateur, l'administration passe au membre actif le plus ancien, ou le groupe est supprimé s'il est seul ; groupes `drawn` → il reste « Deleted user » et l'administration est transférée de la même façon.
  - Tests : les quatre cas.
  - Fin : `uv run pytest -q app/tests/test_account_deletion.py` vert.

- [x] **3.7 Mes Secret Santa S04** (6821795)
  - Fichiers : `web/src/app/(app)/groups/page.tsx`, `web/src/components/group/{GroupCard,GroupList,EmptyGroups}.tsx` et tests.
  - Comportement : cartes (nom, pile d'avatars, badge, budget, date « Dec 24 »), bouton “+”, état vide illustré, chargement squelette sans animation décorative.
  - Tests : vide, un, plusieurs, chargement.
  - Fin : `pnpm vitest run src/components/group/GroupCard src/components/group/GroupList` vert.

- [x] **3.8 Création S05** (6216f92)
  - Fichiers : `web/src/app/(app)/groups/new/page.tsx`, `web/src/components/group/{GroupForm,BudgetField,ThemePicker}.tsx` et tests.
  - Comportement : nom, budget (curseur + champ, 1–1 000 ou vide), date, message 280, thème en 3 pastilles ; erreurs par champ ; redirection vers la salle d'attente.
  - Tests : validations, budget vide, thème choisi envoyé.
  - Fin : `pnpm vitest run src/components/group/GroupForm` vert.

- [x] **3.9 Salle d'attente S06/S06b** (dcb1ee4)
  - Fichiers : `web/src/app/(app)/groups/[id]/page.tsx`, `web/src/components/group/{WaitingRoom,ParticipantList,ParticipantRow,InviteShare,WishlistCard}.tsx` et tests.
  - Comportement : informations, participants avec badge administrateur, polling 5 s et rafraîchissement au retour sur l'onglet (F14) ; “Invite” copie ou partage (Web Share API) ; carte “My gift ideas” éditable (F26) ; état « seul » dans la voix 19.3.
  - Tests : liste, copie du lien, édition des idées, polling (faux timers).
  - Fin : `pnpm vitest run src/components/group/ParticipantList src/components/group/WishlistCard src/components/group/InviteShare` vert.

- [x] **3.10 Actions d'administration S13 et S16** (a0a8812)
  - Fichiers : `web/src/app/(app)/groups/[id]/settings/page.tsx`, `web/src/components/group/{AdminMenu,RemoveMemberSheet,RegenerateLinkSheet,LeaveGroupSheet,DeleteGroupSheet}.tsx` et tests.
  - Comportement : modification (champs verrouillés après tirage), régénération avec confirmation, retrait d'un participant, quitter (membre), suppression par saisie du nom.
  - Tests : chaque feuille (confirmation, chargement, erreur).
  - Fin : `pnpm vitest run src/components/group` vert.

- [x] **3.11 Jointure S08 et erreurs S15** (232b2db)
  - Fichiers : `web/src/app/(public)/join/[code]/page.tsx`, `web/src/components/join/*`, `web/src/app/not-found.tsx`, `web/src/app/error.tsx`, `web/src/components/errors/*` et tests.
  - Comportement : aperçu ; visiteur → boutons de compte avec `next=/join/<code>` ; connecté → nom affiché prérempli et “Join” ; états déjà membre (lien vers le groupe), tiré, plein, lien invalide ; erreurs réseau et 404.
  - Tests : les six états de S08.
  - Fin : `pnpm vitest run src/components/join` vert.

- [x] **3.12 Bout en bout groupes** (9582df4)
  - Fichiers : `web/tests/e2e/groups.spec.ts`.
  - Comportement : A crée un groupe ; B s'inscrit depuis le lien et revient sur le lien ; C rejoint ; B quitte puis rejoint ; A retire C ; A régénère le lien et l'ancien est refusé ; un non-membre reçoit 404 sur l'URL du groupe.
  - Fin : `pnpm --dir web exec playwright test groups` vert.

## Critères de fin de phase

### Phase 3
- [x] F10 à F19 (`test_groups`, `test_invites`, `test_members`, `groups.spec`)
- [x] F26 Idées cadeaux (`test_members`, `WishlistCard`)
- [x] RG5 à RG9, RG14, RG16, RG18 à RG20 (`test_access`, `test_account_deletion`, `test_invites`)
