# Phase 7 archivée (PR #7)

## Phase 7 : Refonte (branche `phase-7-refonte`) : 6 tâches

> Demande de l'utilisateur du 7 décembre 2026 (captures d'une app de référence). Contrat, vagues, avancement : `docs/phase-7.md`. Direction : `docs/design-log.md` section 7.

- [x] **7.1 Contrat (pilote)** (92e9b4c)
  - Résultat : migration 0005 (`budget_min`, `budget_max`, `currency`), schémas et types, `lib/money.ts`, jetons blancs et Outfit, photo d'en-tête, textes « Wishlist ».
  - Fin : API et web verts, `pnpm gen:api` sans dérive.

- [x] **7.2 Primitives et coquille (cluster A)** (d3484f2)
  - Résultat : composants `ui/*` et `layout/*` restylés selon la section 7, nouveaux `Tile`, `RowLink`, `ChipGroup`, `StepProgress`, `PageTitle`, `HeroPhoto` ; accueil S01 refait.
  - Fin : `pnpm vitest run src/components/ui src/components/layout` vert, `pnpm build` vert.

- [x] **7.3 Comptes, réglages, liste des groupes (cluster B)** (9293880)
  - Résultat : S02, S03, S14, S04, `/privacy`, erreurs, dans la nouvelle direction.
  - Fin : `pnpm vitest run src/components/auth src/components/settings src/components/group/GroupCard src/components/group/GroupList` et `playwright test accounts` verts.

- [x] **7.4 Création en étapes, écran « prêt », QR code (cluster C)** (3d8519e)
  - Résultat : création en 3 étapes (nom et date ; budget : aucun, max, min ou les deux, montants rapides, devise ; création) puis écran « It's ready! » (`/groups/[id]/invite`) avec partage, copie et QR code ; réglages du groupe (S13) avec les mêmes champs.
  - Fin : tests unitaires des étapes et du QR, `playwright test groups` vert.

- [x] **7.5 Salle d'attente, tirage, révélation, jointure (cluster D)** (b07764b)
  - Résultat : S06/S06b, S07, S12, S08, S09 à S11 dans la nouvelle direction, sur fond blanc ; rangée « My wishlist ».
  - Fin : `pnpm vitest run src/components/group src/components/reveal src/components/join` et `playwright test draw errors` verts.

- [x] **7.6 Accessibilité et déploiement (pilote)** (accessibilité ; déploiement après fusion)
  - Résultat : `a11y.spec` (clair seulement) vert, suite complète, revue, mise en production par `deploy/deploy.sh`.
  - Fin : `scripts/smoke.sh https://santa.lucaszivan.app` vert ; captures à valider par l'utilisateur.

## Critères de fin de phase

### Phase 7
- [x] Fond blanc partout, plus de mode sombre (`contrast.test`, `a11y.spec`)
- [x] Création en étapes, budget min/max, devise, QR code (7.4)
- [ ] Rendu fidèle à la direction de la section 7 (à valider par l'utilisateur sur captures)

> À valider par l'utilisateur : rendu sur captures puis sur téléphone après déploiement ; police Outfit (repli possible sur `/opt/inventaire/docs/hig.md`, P7.3).
