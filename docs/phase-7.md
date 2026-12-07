# Phase 7 : Refonte

Branche `phase-7-refonte`. Direction : `docs/design-log.md` section 7. Référence : captures fournies par l'utilisateur le 7 décembre 2026.

## Avancement

| Vague | Cluster | Tâches | Qui | Statut | Commits |
| --- | --- | --- | --- | --- | --- |
| 0 | Contrat | 7.1 | pilote | fait | 92e9b4c |
| 1 | A Primitives et coquille | 7.2 | worker | fait | d3484f2, fa7050d, b77622f |
| 2 | B Comptes, réglages, liste | 7.3 | worker | fait | 9293880 |
| 2 | C Création, « prêt », QR | 7.4 | worker | fait | 3d8519e |
| 2 | D Salle d'attente, tirage, révélation, jointure | 7.5 | worker | fait | a3998d5, b07764b, 1e85355 |
| 3 | Accessibilité, déploiement | 7.6 | pilote | accessibilité faite ; déploiement après fusion | |

## Contrat

**API** (migration 0005) : `GroupCreate`/`GroupUpdate`/`GroupSummary`/`GroupDetail`/`Reveal` portent `budget_min`, `budget_max` (entiers 1 à 100 000 ou null) et `currency` (`EUR` par défaut ; liste dans `web/src/lib/money.ts`). `budget_min > budget_max` : 422 `VALIDATION_ERROR` sur `budget_min`. Après tirage, budget et devise verrouillés (409 `GROUP_LOCKED`) comme le reste hors nom et message.

**Web, partagé** :
- `lib/money.ts` : `CURRENCIES`, `formatAmount`, `currencySymbol`, `formatBudget` (« €30 max », « €10 min », « €10–€30 », null). Tout affichage de budget passe par lui.
- Jetons `styles/tokens.css` (lecture seule pour les workers B, C, D) : `bg` blanc, `surface-2` tuiles, `surface-3`, `ink`/`on-ink` (chip choisie), `success-soft`, rayons `field` 16, `tile` 24, `button` pilule, `sheet` 28, tailles `display` 64 à `caption` 13. Police Outfit.
- Photo : `public/images/hero.webp` (1200x960).
- Primitives livrées par A (signatures figées pour la vague 2) :
  - `ui/Button` : variantes `primary` (pilule 60 px accent), `secondary` (pilule `surface-2`), `danger`, `ghost` (lien texte centré) ; `ui/IconButton` rond 60 px `surface-2` avec `label` (aria).
  - `ui/PageTitle` `{ children, sub?: string }` : h1 36 px gras à gauche, sous-titre 17 px `text-2`.
  - `ui/Tile` `{ label: string, value: ReactNode, onClick?, href? }` : tuile `surface-2` libellé au-dessus, valeur 24 px.
  - `ui/RowLink` `{ icon: LucideIcon, title, subtitle?, href? | onClick?, tone?: "accent" | "success" }`.
  - `ui/ChipGroup` `{ label (aria), options: {value,label}[], value, onChange }` (radiogroup, pastilles).
  - `ui/StepProgress` `{ step: number, total: number }` (segments ; `aria-label` « Step 1 of 3 »).
  - `layout/HeroPhoto` `{ children?: ReactNode (posé en bas à gauche, ex. puce), height?: "short" | "tall" }`.
  - `ui/NavBar` `{ back?: {href}|{onClick}, title?: string, actions?: ReactNode }` : barre simple, chevron, titre centré facultatif, transparente sur photo (`overPhoto`).
  - `ui/ActionBar` : bas d'écran blanc collant, sans flou, zones sûres.
  - `ui/TextField`, `ui/TextArea`, `ui/PasswordField`, `ui/Sheet`, `ui/ConfirmSheet`, `ui/Switch`, `ui/Toast`, `ui/Avatar`, `ui/AvatarStack`, `ui/Badge` : mêmes API qu'avant, nouveau style.
- Routes : création `/groups/new` (étapes internes, une seule page) ; après création `router.replace("/groups/<id>/invite")` ; l'écran « prêt » est aussi la cible de « Share the link » (administrateur) depuis la salle d'attente.
- e2e : `tests/e2e/helpers.ts` gagne `createGroupViaUi(page, name): Promise<string>` (id du groupe ; écrit par C, utilisé par D) ; le parcours : remplir « Name » (`en.groupForm.nameLabel`), `en.create.continue`, puis `en.groups.newSubmit` à l'étape budget (« Pas de budget » par défaut), arrivée sur `/groups/<id>/invite`.
- Clés `en.json` : chaque worker n'ajoute que sous ses préfixes (A : `ui`, `home`, `shell` ; B : `auth`, `register`, `login`, `settings`, `groups`, `errors`, `privacy` ; C : `groupForm`, `create`, `invite`, `groupSettings` ; D : `waitingRoom`, `draw`, `reveal`, `join`, `group`).

## Ensembles de fichiers

- **A** : `web/src/components/ui/**`, `web/src/components/layout/**`, `web/src/components/brand/**`, `web/src/app/(public)/page.tsx` (+ test), `web/src/app/layout.tsx` (corps seulement), `web/src/styles/globals.css`, `web/src/messages/en.json` (préfixes A).
- **B** : `web/src/components/auth/**`, `web/src/components/settings/**`, `web/src/components/errors/**`, `web/src/app/(public)/{login,register,privacy}/**`, `web/src/app/(app)/settings/**`, `web/src/app/(app)/groups/page.tsx`, `web/src/components/group/{GroupCard,GroupList,EmptyGroups}*`, `web/src/app/{not-found,error}.tsx`, `web/tests/e2e/accounts.spec.ts`, `en.json` (préfixes B).
- **C** : `web/src/app/(app)/groups/new/**`, `web/src/app/(app)/groups/[id]/invite/**`, `web/src/app/(app)/groups/[id]/settings/**`, `web/src/components/group/{GroupForm,BudgetField,ThemePicker,InviteShare,RegenerateLinkSheet,DeleteGroupSheet,RemoveMemberSheet,AdminMenu}*`, nouveaux `web/src/components/create/**`, `web/tests/e2e/{groups.spec.ts,helpers.ts}`, `web/package.json` (dépendance QR), `en.json` (préfixes C).
- **D** : `web/src/app/(app)/groups/[id]/{page.tsx,reveal/**}`, `web/src/components/group/{WaitingRoom,ParticipantList,ParticipantRow,WishlistCard,StartDrawButton,DrawConfirmSheet,DrawStatus,OpenProgress,CancelDrawSheet,DrawCancelledBanner,LeaveGroupSheet}*`, `web/src/components/reveal/**`, `web/src/components/join/**`, `web/src/app/(public)/join/**`, `web/tests/e2e/{draw,errors}.spec.ts`, `en.json` (préfixes D).
- **Pilote** : `web/tests/e2e/{a11y,pwa}.spec.ts`, `docs/**`, `TASKS.md`, contrat.

## Décisions

- P7.1 : une seule photo pour tous les en-têtes ; masque de fondu vers le blanc (pas de dégradé de couleur, la règle anti-slop reste).
- P7.2 : vague 1 = primitives seules, pour que B, C, D construisent sur des signatures figées.
- P7.3 : Outfit gardée ; si l'utilisateur ne l'aime pas sur captures, repli sur la grammaire de l'inventaire (`/opt/inventaire/docs/hig.md` : police du système, titre 34/41 700, corps 17/22, graisses 400/600).
- P7.4 : fondu de `HeroPhoto` par masque SVG (`.hero-fade`) ; `NavBar` n'affiche plus de h1 : chaque écran porte un seul `PageTitle` ; `trailing`/`voice` obsolètes, à retirer par B, C, D.
- P7.5 : création en 2 étapes + écran « prêt » (la barre montre 3 segments, le 3e est l'écran « prêt ») ; libellé `groups.newSubmit` « Create the Secret Santa ».
- P7.6 : composants morts retirés (`GiftTag`, `InviteShare`, `AdminMenu`, props `trailing`/`voice`) ; aperçu public avec date et budget (D42).
- P7.7 : `a11y.spec` en clair seulement ; parcours clavier adapté aux étapes.
- P7.8 : revue de clôture : 6 problèmes corrigés (double création pendant la navigation, cibles de 40 px, focus invisible du champ date, focus perdu à l'étape 2, « max »/« min » en dur, thème appliqué sur la révélation) ; code mort et 15 clés inutilisées retirés ; exception du champ date retirée du test clavier.
- P7.9 : typographie mixte à la demande de l'utilisateur : Outfit pour les titres d'écran, les grands nombres et le nom tiré ; police du système et échelle de `/opt/inventaire/docs/hig.md` pour le reste (titre 34/41, corps 17/22, secondaire 15/20, chiffres tabulaires).
