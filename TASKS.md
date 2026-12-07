# TASKS.md : suivi d'avancement

> Règles : une tâche = un commit ; coche avec le hash court ; vérification ciblée ; suite complète en clôture et en CI (`gh pr checks` après chaque push).
> Tâche bloquée : commande et erreur dans « Problèmes bloquants » ; si la suite en dépend, marqueur d'arrêt.
> Phase terminée : `STOP: validation requise` seul sur la dernière ligne. Tout terminé : `ALL DONE` seul sur la dernière ligne.
> Référentiel : `docs/cahier-des-charges.md` (IDs F, RG, S, R stables). Branche de base : `master`.

## Critères de fin de phase

Phases 1 à 7 archivées dans `docs/archive/`.


## Décisions prises
- D1 : branche de base `master` (pas `main`).
- D2 : la racine du dépôt joue le rôle de `santa-planner/` (section 10).
- D3 : pas de Figma ; le pilote est directeur artistique ; `docs/design-log.md` est la référence visuelle ; cahier mis à jour (1.1).
- D4 : hébergement sur le VPS existant derrière Traefik (Caddy retiré), domaine santa.lucaszivan.app, `deploy.sh` manuel, pas de déploiement automatique.
- D5 : Python par uv ; SQLAlchemy 2 synchrone + psycopg 3.
- D6 : tests API sur un vrai PostgreSQL 16 avec rollback par test.
- D7 : messages d'erreur de l'API en anglais (l'exemple en français de la section 12 est corrigé).
- D8 : photos servies par l'API sous `/api/media/avatars/`, volume hors du code.
- D9 : code d'invitation `token_urlsafe(9)`, 12 caractères, 72 bits.
- D10 : `COOKIE_SECURE` configurable (faux en développement et en e2e HTTP).
- D11 : F26 et R18 en phase 3 (la carte de la phase 4 en a besoin).
- D12 : l'administrateur ne peut pas quitter son groupe (`ADMIN_CANNOT_LEAVE`) ; F33 reste en V1.
- D13 : RG18, groupe tiré : l'administration passe au membre actif le plus ancien ; compte supprimé anonymisé `deleted-<8 hex>`, affiché « Deleted user ».
- D14 : annulation du tirage visible par tous grâce à `groups.draw_cancelled_at` ; bannière jusqu'à fermeture (localStorage).
- D15 : retour après connexion par `?next=`, chemins relatifs seulement.
- D16 : Next.js 15 fixé ; Node 22 ; pnpm par corepack.
- D17 : limitation de débit slowapi en mémoire (un processus API) ; IP réelle lue depuis Traefik seulement.
- D18 : détection des textes en dur par expression régulière, exception par commentaire `slop-allow`.
- D19 : page `/privacy` ajoutée (exigée par la section 14, absente de la section 7).
- D20 : un e2e par phase, pas seulement en phase 5.
- D21 : recadrage côté client, nouvelle validation et recadrage côté serveur.
- D22 : jauge `@zxcvbn-ts/core` côté client, décision par `zxcvbn` côté serveur.
- D23 : session de 30 jours fixes depuis la connexion.
- D24 : « membre le plus ancien » = plus petit `joined_at`.
- D25 : CSRF : sans `X-Requested-With`, 403 `CSRF_HEADER_MISSING`.
- D26 : la base de Metabase du VPS ne lit pas la base de Santa Planner (aucun ajout à `hidden.conf`).
- D27 : l'API ne fait confiance à `X-Forwarded-For` que depuis son proxy (`FORWARDED_ALLOW_IPS`, `*` en dev où l'API n'écoute que sur 127.0.0.1, réseau `proxy` en prod) ; la limitation par IP de 2.4 doit le vérifier par un test.
- D28 : erreurs HTTP de FastAPI : 401 → `NOT_AUTHENTICATED`, 403 → `FORBIDDEN` ; `HTTPException(status, {"code", "message"})` garde le code documenté.

- D29 : `AppError` porte `fields` ; `INVALID_PSEUDO` désigne le champ pseudo.
- D30 : limite de connexion configurable (`LOGIN_RATE_LIMIT`, 5/minute par défaut) ; le compose local et l'e2e la montent à 100/minute.
- D32 : l'API ne fait confiance à `X-Forwarded-For` que depuis un proxy désigné (web en dev, Traefik en prod) ; en prod `/api` passe par Traefik directement, qui ignore les en-têtes forwarded du client (à vérifier en 6.1/6.3).
- D31 : `.webp` déclaré à `mimetypes` (image slim sans `/etc/mime.types`).
- D33 : ce que voit l'appelant d'un groupe est décidé dans `app/services/group_views.py` seulement (code d'invitation à l'administrateur, aucune idée cadeau d'autrui).
- D34 : toute modification concurrente d'un groupe (jointure, retrait, tirage) passe par `access.lock_group` (`FOR UPDATE`, ligne rechargée).
- D35 : R18 et R19 dans `app/routers/members.py` ; `GroupDetail.opened_count` existe déjà (`None` jusqu'à la phase 4).
- D36 : R20–R22 dans `app/routers/draw.py` ; seul R22 lit `assignments`. Un compte supprimé reste dans un groupe tiré et le quitte à l'annulation (RG18 + RG15).
- D37 : la page du groupe ne bascule vers `/reveal` que sur un passage open → drawn observé ; sinon bouton « Open my gift » (pas de boucle avec Retour).
- D38 : le service worker ne met en cache que la page hors ligne et les icônes, en réseau d'abord ; `/api/*` et les pages ne passent jamais par le cache.
- D39 : production sur le VPS (`/opt/apps/santa-planner`, stack `/opt/forge/stacks/santa-planner`), mise à jour par `deploy/deploy.sh` ; l'API ne croit `X-Forwarded-For` que du réseau `proxy`.
- D40 : budget en unités entières de la devise du groupe, 1 à 100 000, min ≤ max ; devises EUR, USD, GBP, CHF, CAD, AUD, JPY, SEK, NOK, DKK, PLN ; `max_budget_euros` renommé `budget_max`.
- D41 : refonte phase 7 : interface claire uniquement, Outfit, photo Pexels libre ; le choix du thème disparaît de l'interface (colonne conservée).
- D42 : l'aperçu public du lien (F12) montre aussi la date d'échange et le budget, comme l'invitation de la référence ; rien d'autre.
- D43 : retouches après essai sur téléphone : icônes sans fond coloré, contenu jamais caché sous la barre d'actions (hauteur mesurée), progression plus visible, phrase « Nobody ever draws themselves » retirée de l'accueil.
- D44 : phase 9 d'après l'avis d'un graphiste : statut en tête de l'écran du groupe, date et budget dans une bande unique (`FactStrip`), révélation en étiquette avec « mission », photo limitée à l'accueil, la liste et le groupe, textes resserrés, cibles de 44 px, marges de 20 px.

## Problèmes bloquants

ALL DONE
