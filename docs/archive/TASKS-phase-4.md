# Phase 4 archivée (PR #4)

## Phase 4 : Tirage et révélation (branche `phase-4-tirage`) : 9 tâches

> Contrat, vagues, avancement : `docs/phase-4.md`.

- [x] **4.1 Contrat tirage (pilote)** (20947f1)
  - Résultat : migration `assignments` (section 11) ; schéma `Reveal` ; `opened_count` dans `GroupDetail` ; signatures R20–R22 ; types et clés `en.json` de S07, S09–S12.
  - Fichiers : `api/alembic/versions/0004_assignments.py`, `api/app/models/assignment.py`, `api/app/schemas/reveal.py`, `api/app/routers/groups.py` (signatures), `web/src/lib/api-types.ts`, `web/src/messages/en.json`.
  - Fin : migration montée/descendue ; `pnpm gen:api` sans dérive.

- [x] **4.2 Algorithme et contraintes** (13c5b71)
  - Fichiers : `api/app/services/draw.py` (`draw_cycle`), `api/app/tests/{test_draw_cycle,test_assignment_constraints}.py`.
  - Comportement : section 13.
  - Tests : 1 000 tirages de 3 à 50 membres (cycle unique, aucun auto-tirage, chacun tiré une fois) ; moins de 3 → exception ; en base, auto-tirage et bénéficiaire en double refusés.
  - Fin : `uv run pytest -q app/tests/test_draw_cycle.py app/tests/test_assignment_constraints.py` vert.

- [x] **4.3 Lancer et annuler (R20, R21)** (58b1610)
  - Fichiers : `api/app/services/draw.py` (`launch_draw`, `cancel_draw`), `api/app/routers/groups.py` (handlers), `api/app/tests/test_draw_routes.py`.
  - Comportement : transaction, `SELECT … FOR UPDATE`, `NOT_ENOUGH_MEMBERS`, `GROUP_DRAWN` ; annulation : paires supprimées, `opened_at` remis à zéro, statut `open`, `draw_cancelled_at` posé (RG15) ; `GROUP_NOT_DRAWN`.
  - Tests : droits, deux lancements simultanés (un seul réussit), annulation puis nouveau tirage.
  - Fin : `uv run pytest -q app/tests/test_draw_routes.py` vert.

- [x] **4.4 Révélation R22 et confidentialité** (0c5cc28)
  - Fichiers : `api/app/routers/groups.py` (handler reveal), `api/app/tests/{test_reveal,test_privacy}.py`.
  - Comportement : renvoie seulement le bénéficiaire de l'appelant, ses idées et le budget ; `opened_at` posé une fois (idempotent) ; `opened_count` pour l'administrateur seulement.
  - Tests : `test_privacy` appelle chaque route GET et POST de groupe en tant que chaque membre (administrateur compris) et vérifie qu'aucune réponse ne contient le bénéficiaire d'un autre ni les idées d'un non-bénéficiaire (RG12, RG13, RG17).
  - Fin : `uv run pytest -q app/tests/test_reveal.py app/tests/test_privacy.py` vert.

- [x] **4.5 Cadeau fermé S09** (9edba6c)
  - Fichiers : `web/src/components/reveal/{GiftScene,Snow,GiftBox}.tsx`, tests.
  - Comportement : plein écran, dégradé vers le rouge sombre du thème (seul dégradé autorisé), neige CSS légère, oscillation de 2°, “Tap to open” ; activable au clavier ; `prefers-reduced-motion` coupe neige et oscillation.
  - Tests : rendu, mouvement réduit, activation clavier.
  - Fin : `pnpm vitest run src/components/reveal/GiftScene` vert.

- [x] **4.6 Ouverture S10 et carte S11** (0b9ef08)
  - Fichiers : `web/src/components/reveal/{GiftOpening,DrawCard}.tsx`, tests.
  - Comportement : couvercle, confettis rouge/blanc/argent, flash chaud, carte retournée en 1,2 s ; carte : photo, nom (serif), “You're giving a gift to…”, budget, idées ou état sans idées, “Got it” ; mouvement réduit = fondu simple.
  - Tests : avec/sans photo, avec/sans idées, mouvement réduit sans confettis.
  - Fin : `pnpm vitest run src/components/reveal` vert.

- [x] **4.7 Page de révélation** (afa3dd3)
  - Fichiers : `web/src/app/(app)/groups/[id]/reveal/page.tsx`, tests.
  - Comportement : appelle R22 à l'ouverture ; si déjà ouvert, montre directement la carte ; “Got it” revient au groupe.
  - Tests : premier passage, retour.
  - Fin : `pnpm vitest run src/app` vert.

- [x] **4.8 Tirage et après tirage S07, S12, F21** (19daefd)
  - Fichiers : `web/src/components/group/{StartDrawButton,DrawConfirmSheet,DrawStatus,OpenProgress,CancelDrawSheet,DrawCancelledBanner}.tsx`, `web/src/components/group/WaitingRoom.tsx`, tests.
  - Comportement : bouton “Start the draw” inactif sous 3 avec explication ; confirmation ; tous les écrans ouverts basculent en moins de 6 s quand le statut passe à `drawn` (transition 8.6) ; S12 : “See my draw again”, progression administrateur “5 of 8 have opened”, annulation discrète ; bannière “The draw was cancelled” jusqu'à fermeture.
  - Tests : inactif sous 3, bascule sur changement de statut, progression, bannière.
  - Fin : `pnpm vitest run src/components/group` vert.

- [x] **4.9 Bout en bout complet (critère de la section 15)** (e24f773)
  - Fichiers : `web/tests/e2e/draw.spec.ts`.
  - Comportement : trois utilisateurs : inscription, création, jointures par lien, tirage, bascule sans rechargement, ouverture des trois cadeaux, chacun a un bénéficiaire différent et pas lui-même ; puis annulation et nouveau tirage.
  - Fin : `pnpm --dir web exec playwright test draw` vert.

## Critères de fin de phase

### Phase 4
- [x] F20 à F25 (`test_draw_routes`, `test_reveal`, `draw.spec`)
- [x] RG10 à RG13, RG15, RG17 (`test_draw_cycle`, `test_assignment_constraints`, `test_privacy`)
- [x] Parcours trois utilisateurs de la section 15 (`draw.spec`)
- [x] Bascule en moins de 6 secondes (`draw.spec`, attente bornée à 6 s)
