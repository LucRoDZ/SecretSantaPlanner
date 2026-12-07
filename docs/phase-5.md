# Phase 5 : Finitions

Branche `phase-5-finitions` (depuis `master` après fusion de la PR #4). Tâches 5.1 à 5.6 de `TASKS.md`.

## Avancement

| Vague | Cluster | Tâches | Par | Statut | Commits |
| --- | --- | --- | --- | --- | --- |
| 0 | Contrat, confidentialité | 5.4 | pilote | fait | 5403639 |
| 1 | A États et retours | 5.1 | worker | fait | 77c9c1e |
| 1 | B PWA | 5.2 | worker | fait | 8556806 |
| 1 | C Cas d'erreur et README | 5.5, 5.6 | worker | fait | 0b90bd7, 4cad583, d4aeaf0 |
| 2 | D Accessibilité AA | 5.3 | worker | fait | 5bb154d, 6d99245 |

## Contrat (figé pour la phase)
- Page publique `/privacy` (`web/src/app/(public)/privacy/page.tsx`), liée depuis S01 (ActionBar), S02 (sous le formulaire) et S14 ; textes `privacy.*`.
- Dépendance de test `@axe-core/playwright` installée (5.3).
- Fichiers par cluster (disjoints) :
  - A : `web/src/components/**` et `web/src/app/**` sauf `web/src/app/layout.tsx`, `web/src/app/(public)/privacy/*`, `web/src/components/layout/ServiceWorker.tsx` ; `web/src/messages/en.json` (seul éditeur en vague 1) ; `docs/design-log.md`.
  - B : `web/public/**`, `web/src/app/layout.tsx`, `web/src/components/layout/ServiceWorker.tsx`, `web/next.config.ts`, `web/tests/e2e/pwa.spec.ts`.
  - C : `web/tests/e2e/errors.spec.ts`, `web/tests/e2e/helpers.ts` (ajouts seulement), `README.md`, `.env.example`.
- Aucun changement d'API ni de schéma dans cette phase.

## Décisions de la phase
- P5.1 : 5.4 faite par le pilote (petite, touche S01, S02 et S14 que A relit) ; S14 avait déjà son lien.
- P5.2 : 5.3 en vague 2, après A : les corrections d'accessibilité touchent les mêmes composants.
- P5.3 : étiquette cadeau du journal de design réalisée (`components/ui/GiftTag.tsx`) pour S04, S06, S11 ; les points 1 et 10 de la checklist 19.6 (jugement visuel) restent à valider sur captures après déploiement.
- P5.4 : e2e de limitation de connexion avec un `X-Forwarded-For` propre au test (possible en local seulement, D32) ; e2e « session expirée » par un 401 en cours d'usage (le drapeau `expired=1` ne vient que de là).
- P5.5 : délai Playwright porté à 90 s (parcours multi-utilisateurs qui attendent le polling).
- P5.6 : revue de clôture : 7 problèmes corrigés (page /privacy et S14 disent ce qui reste d'un compte supprimé dans un groupe tiré ; test de focus qui acceptait une ombre permanente ; assertions e2e toujours vraies (double clic, portée et cache du SW) ; coquille du SW en réseau d'abord ; 404 de la page reveal traité comme « introuvable »).
