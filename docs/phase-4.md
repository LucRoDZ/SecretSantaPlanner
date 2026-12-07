# Phase 4 : Tirage et révélation

Branche `phase-4-tirage` (depuis `master` après fusion de la PR #3). Tâches 4.1 à 4.9 de `TASKS.md`.

## Avancement

| Vague | Cluster | Tâches | Par | Statut | Commits |
| --- | --- | --- | --- | --- | --- |
| 0 | Contrat | 4.1 | pilote | fait | 20947f1 |
| 1 | A Tirage API | 4.2, 4.3, 4.4 | worker | fait | 13c5b71, 58b1610, 0c5cc28 |
| 1 | B Scène cadeau | 4.5, 4.6, 4.7 | worker | fait | 9edba6c, 0b9ef08, afa3dd3 |
| 1 | C Tirage dans le groupe | 4.8 | worker | fait | 19daefd |
| 2 | D Bout en bout | 4.9 | pilote | fait | e24f773 |

## Contrat (figé pour la phase)

### API
- Migration `0004_assignments.py` : table `assignments` (section 11), contraintes nommées `assignments_receiver_once`, `assignments_no_self`, `assignments_giver_member`, `assignments_receiver_member`.
- Modèle `app.models.Assignment`.
- Schémas (`app/schemas/group.py`) : `GroupDetail.opened_count` (administrateur, groupe tiré : nombre de membres avec `opened_at`), `GroupDetail.has_opened` (l'appelant a ouvert son cadeau) ; `Reveal {receiver: RevealReceiver {user_id, display_name, avatar_url, is_deleted}, receiver_wishlist, max_budget_euros}` ; `MIN_DRAW_MEMBERS = 3`. Calculés dans `group_views.group_detail`.
- Erreurs : `not_enough_members()` 409 `NOT_ENOUGH_MEMBERS`, `group_not_drawn()` 409 `GROUP_NOT_DRAWN` (plus `group_drawn()` existant).
- Routes `app/routers/draw.py` (501 tant que non faites) : R20 `POST /api/groups/{group_id}/draw` → `GroupDetail` ; R21 `POST /api/groups/{group_id}/draw/cancel` → `GroupDetail` ; R22 `POST /api/groups/{group_id}/reveal` → `Reveal`.

### Web
- Dépendances : `framer-motion`, `canvas-confetti` (+ types).
- `src/lib/types.ts` : `Reveal`, `RevealReceiver` ; `MIN_DRAW_MEMBERS`.
- `src/lib/draw.ts` : `useStartDraw(id)`, `useCancelDraw(id)` (mettent le `GroupDetail` en cache), `useReveal(id)` (mutation, rafraîchit le groupe), `cancelBannerKey(groupId, cancelledAt)` (localStorage, D14).
- Parcours : `/groups/[id]` groupe `drawn` et `has_opened = false` → bascule vers `/groups/[id]/reveal` (S09 → S10 → S11) ; `has_opened = true` → S12 dans la page du groupe ; “Got it” → `/groups/[id]`. Page reveal sur un groupe `open` → retour à `/groups/[id]`.
- Textes : B AJOUTE ses clés sous `reveal`, C sous `draw`.

### Sélecteurs e2e à préserver
Boutons par texte : `draw.start`, `draw.confirm`, `reveal.tapToOpen` (le cadeau est un bouton dont le nom accessible est ce texte), `reveal.gotIt`, `draw.seeAgain`, `draw.cancel`, `draw.cancelConfirm`. Nom du bénéficiaire en titre de niveau 2 sur la carte (`role=heading`, level 2).

## Décisions de la phase
- P4.1 : R20–R22 dans `app/routers/draw.py` : un seul worker API (4.2 à 4.4 se suivent).
- P4.2 : `GroupDetail.has_opened` et `RevealReceiver.is_deleted` ajoutés au schéma du cahier : la bascule S09/S12 et l'affichage d'un bénéficiaire supprimé en ont besoin.
- P4.3 : la concurrence de deux lancements est prouvée par le verrou (second appel → `GROUP_DRAWN`) ; une vraie course est impossible avec la session de test partagée.
- P4.4 : revue de clôture : 5 problèmes corrigés (comptes supprimés retirés à l'annulation et exclus d'un nouveau tirage ; plus de boucle de redirection vers /reveal : bascule seulement sur un passage open → drawn vu par l'écran, bouton « Open my gift » et lien « Not now » sur la scène ; annulation détectée sur la page reveal (polling, message dédié) ; focus sur le nom tiré ; voile de transition lisible par les lecteurs d'écran).
