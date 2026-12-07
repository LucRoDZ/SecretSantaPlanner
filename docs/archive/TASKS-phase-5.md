# Phase 5 archivée (PR #5)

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

## Critères de fin de phase

### Phase 5
- [x] Accessibilité AA (`a11y.spec`)
- [x] PWA installable (`pwa.spec` ; installation sur un vrai téléphone à valider par l'utilisateur)
- [x] Checklist 19.6 de chaque écran (journal de design)
- [ ] Fluidité 60 images par seconde et premier affichage sous 2 s en 4G (à valider par l'utilisateur)

> Restent à valider par l'utilisateur : installation sur un vrai téléphone ; 60 images/s et premier affichage sous 2 s en 4G ; points 1 et 10 de la checklist 19.6 sur captures.
