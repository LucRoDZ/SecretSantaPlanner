# Phase 3 : Groupes et invitations

Branche `phase-3-groupes` (depuis `master` après fusion de la PR #2). Tâches 3.1 à 3.12 de `TASKS.md`.

## Avancement

| Vague | Cluster | Tâches | Par | Statut | Commits |
| --- | --- | --- | --- | --- | --- |
| 0 | Contrat, accès, codes | 3.1, 3.2 | pilote | fait | ecdc0bc, 2d72523 |
| 1 | A Routes groupes | 3.3 | worker | fait | ee568b9 |
| 1 | B Jointure et membres | 3.4, 3.5 | worker | fait | 6dfedd3, f99e873 |
| 1 | C Liste et création | 3.7, 3.8 | worker | fait | 6821795, 6216f92 |
| 2 | D Salle d'attente et réglages | 3.9, 3.10 | worker | fait | dcb1ee4, a0a8812 |
| 2 | E Jointure et erreurs (web) | 3.11 | worker | fait | 232b2db |
| 2 | F RG18 groupes | 3.6 | worker | fait | d957926 |
| 3 | G Bout en bout | 3.12 | pilote | fait | 9582df4 |

## Contrat (figé pour la phase)

### API
- Migration `0003_groups.py` : type `group_status`, tables `groups` et `group_members` (section 11), index `idx_members_user`, `idx_groups_admin`.
- Modèles : `app.models.Group` (`members` triés par `joined_at`, cascade), `app.models.GroupMember` (`user` chargé en jointure).
- Schémas `app/schemas/group.py` : `GroupCreate`, `GroupUpdate` (seuls les champs envoyés comptent : `model_fields_set` ; `null` efface description, budget, date), `GroupSummary` (+ `is_admin`), `MemberPreview {display_name, avatar_url}`, `Member` (+ `is_deleted`), `GroupDetail` (`opened_count` toujours `None` en phase 3), `InviteCodeOut`, `InvitePreview` (+ `is_member`, `group_id` seulement si l'appelant est déjà membre), `JoinIn`, `MemberUpdate`. Constantes `MAX_MEMBERS = 50`, `MAX_ADMINISTERED_GROUPS = 20`, `PREVIEW_AVATARS = 5`. Textes nettoyés (espaces), texte facultatif vide → `None`.
- Erreurs `app/services/group_errors.py` : `GROUP_NOT_FOUND` 404, `ADMIN_ONLY` 403, `TOO_MANY_GROUPS` 409, `GROUP_LOCKED` 409, `INVITE_INVALID` 404, `ALREADY_MEMBER` 409, `GROUP_DRAWN` 409, `GROUP_FULL` 409, `ADMIN_CANNOT_LEAVE` 409, `MEMBER_NOT_FOUND` 404. Toujours lever ces fonctions, jamais un message écrit à la main.
- `app/services/access.py` : `get_membership`, `get_group_as_member` (404), `get_group_as_admin` (404 / 403), `lock_group` (`FOR UPDATE`).
- `app/services/invites.py` : `generate_code()`, `new_unique_code(db)`.
- `app/services/group_views.py` : `group_summary(group, user)`, `group_detail(db, group, user)`, `member_out(group, member)` : seul endroit qui décide ce que voit l'appelant (code d'invitation à l'administrateur seulement, aucune idée cadeau sauf les siennes, avatar masqué d'un compte supprimé).
- `app/core/security.py` : `optional_user` / `OptionalUser` (utilisateur ou `None`, sans 401).
- Routes (signatures figées, 501 tant que non faites) :
  - `app/routers/groups.py` : R10 `GET /api/groups`, R11 `POST /api/groups` (201), R12 `GET /api/groups/{group_id}`, R13 `PATCH /api/groups/{group_id}`, R14 `DELETE /api/groups/{group_id}` (204), R15 `POST /api/groups/{group_id}/invite/regenerate` ;
  - `app/routers/members.py` : R18 `PATCH /api/groups/{group_id}/me`, R19 `DELETE /api/groups/{group_id}/members/{user_id}` (204) ;
  - `app/routers/invites.py` : R16 `GET /api/invites/{code}` (public, `OptionalUser`), R17 `POST /api/invites/{code}/join` (limite `settings.join_rate_limit`, 20/minute ; 100/minute dans docker compose).
- Tests : `app/tests/factories.py` : `make_user`, `make_group(db, admin, members, **champs)` (membres espacés d'une seconde), `act_as(client, db, user)`, `CSRF`.

### Web
- `src/lib/types.ts` : `GroupSummary`, `GroupDetail`, `Member`, `MemberPreview`, `InvitePreview`, `InviteCodeOut`, `GroupCreate`, `GroupUpdate`, `MemberUpdate`, `JoinIn`, `Theme`, `GroupStatus`, `THEMES`, `MAX_MEMBERS`, `MIN_DRAW_MEMBERS`.
- `src/lib/groups.ts` : clés `GROUPS_KEY`, `groupKey(id)`, `inviteKey(code)` ; `useGroups`, `useGroup(id, {poll})` (5 s + retour sur l'onglet), `useInvitePreview(code)` (sans redirection sur 401), `useCreateGroup`, `useUpdateGroup(id)`, `useDeleteGroup(id)`, `useRegenerateInvite(id)`, `useUpdateMyMembership(id)`, `useRemoveMember(id)`, `useJoinGroup(code)` ; `inviteUrl(code)`, `formatExchangeDate(iso)` (« Dec 24 »).
- `src/components/ui/TextArea.tsx` : champ multiligne (libellé, erreur, aide, compteur).
- Textes partagés `group.*` dans `en.json` (statuts, thèmes, badge, budget, invitation). Chaque worker AJOUTE ses clés sous son préfixe et ne modifie pas les autres : C `groups`, `groupForm` (C peut retirer `groups.placeholder*`) ; D `waitingRoom`, `groupSettings` ; E `join`, `errorPages`.
- Thème d'un groupe : `data-theme={group.theme}` sur le conteneur de la page du groupe (jetons existants).
- Routes web : `/groups`, `/groups/new`, `/groups/[id]`, `/groups/[id]/settings`, `/join/[code]` (publique).

### Sélecteurs e2e à préserver
Pas de `data-testid`. Champs par libellé (`groupForm.*Label`, `join.displayNameLabel`, `waitingRoom.wishlistLabel`), boutons par texte (`groups.newGroup` en `aria-label` du bouton « + », `groupForm.submit`, `group.invite`, `join.submit`, `waitingRoom.leave`, `groupSettings.*`), lignes de participants par nom affiché.

## Décisions de la phase
- P3.1 : R18 et R19 dans `app/routers/members.py` (et non `groups.py`) pour que les clusters A et B aient des fichiers disjoints.
- P3.2 : 3.2 (accès, codes) faite par le pilote dans le contrat : A et B en dépendent.
- P3.3 : `GroupSummary.is_admin`, `Member.is_deleted`, `InvitePreview.is_member` et `group_id` ajoutés au schéma du cahier : S04, l'affichage « Deleted user » et l'état « déjà membre » de S08 en ont besoin.
- P3.4 : `GroupDetail.opened_count` présent dès la phase 3, toujours `None` jusqu'à la phase 4.
- P3.5 : textes des écrans écrits par chaque worker sous son préfixe (comme en phase 2), le pilote fixe les textes partagés `group.*`.
- P3.6 : vague 1 : `Description` et `Wishlist` refusaient `null` (500) ; contrainte déplacée sur le `str` interne. `lock_group` recharge la ligne verrouillée (`populate_existing`).
- P3.7 : `GroupForm` (C) exporte `{initial, lockedFields, submitLabel, onSubmit}`, réutilisé en S13 ; lien vers `/settings` dans la barre de S04.
- P3.8 : groupe tiré en phase 3 : la salle d'attente montre seulement « The draw is done » et les participants ; S12 vient en 4.8.
- P3.9 : revue de clôture : 6 problèmes corrigés (S13 après tirage n'envoie que nom et message ; formulaire réutilisable après un succès ; erreur de chargement des réglages ; lien « déjà membre » rechargé ; bouton « Copy link » à côté du partage (F11) ; RG19 sous verrou de la ligne utilisateur).
