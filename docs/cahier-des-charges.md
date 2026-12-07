# Cahier des charges — Secret Santa Planner

> Nom de travail : **Santa Planner** (nom retenu, Q6). Version 1.3 du 7 décembre 2026 (pas de maquettes Figma : direction artistique tenue dans `docs/design-log.md` ; hébergement sur le VPS existant derrière Traefik ; décisions D1 à D26 de `TASKS.md` intégrées).
> Ce document sert à deux usages : (1) définir les écrans et la direction visuelle (sections 4 à 8, détaillées dans `docs/design-log.md`), (2) piloter le développement avec Claude Code et la skill `pilote` (sections 9 à 17 et 19).
> Les identifiants `F01`, `RG1`, `S01`, `R01` sont stables : les référencer dans TASKS.md, le journal de design et les tests.

## 0. Résumé en dix lignes

Une application web mobile-first pour organiser un Secret Santa entre amis.

1. Chacun crée un compte (pseudo, mot de passe sécurisé, photo de profil).
2. Un utilisateur crée un groupe Secret Santa : nom, montant maximum conseillé, date d'échange, message.
3. Le groupe génère un lien d'invitation à partager (WhatsApp, SMS, etc.).
4. Chaque personne qui ouvre le lien rejoint le groupe avec son compte.
5. Quand tout le monde a rejoint, l'administrateur lance le tirage.
6. L'application change d'état pour tous : une scène « gift » remplace la salle d'attente.
7. Chaque participant ouvre son cadeau et découvre la personne à qui il doit offrir.
8. Chaque personne est tirée exactement une fois, et personne ne se tire soi-même.
9. Personne, pas même l'administrateur, ne peut voir les tirages des autres.
10. Pile technique : API Python (FastAPI) + base SQL (PostgreSQL) + interface Next.js moderne et épurée.

## 1. Contexte, objectifs, périmètre

### 1.1 Contexte et inspiration

Le projet s'inspire d'[Ogueda](https://ogueda.com), appli française de planification de sorties dont le site annonce un Secret Santa 2026 gratuit, par lien, sans téléchargement. Ce qu'on reprend de cet esprit :

- Lancer en moins de deux minutes, sans configuration lourde.
- Partage par lien dans une conversation de groupe.
- Ton simple, ludique, entre amis (pas d'outil RH).
- Gratuit, sans publicité.

Le parcours réel d'Ogueda n'a pas pu être consulté en détail (page web chargée par JavaScript) : ce cahier ne copie aucun écran. Il définit un produit propre.

### 1.2 Objectifs

| Objectif | Mesure |
| --- | --- |
| Créer un groupe et partager le lien rapidement | Moins de 60 secondes après connexion |
| Rejoindre depuis un lien | Moins de 30 secondes, compte déjà créé |
| Tirage correct | 100 % des tirages valides (un cycle, aucun auto-tirage, chaque personne tirée une fois) |
| Confidentialité | Aucune route de l'API ne renvoie le tirage d'un autre utilisateur |
| Rendu | Interface cohérente, fluide à 60 images par seconde sur un téléphone récent |

### 1.3 Hors périmètre de la version 1.0

Paiement et achat de cadeaux, chat de groupe général, application native iOS/Android (une PWA suffit), envoi d'e-mails et de SMS, multilingue (français seulement), mode entreprise.

## 2. Utilisateurs et rôles

| Rôle | Description | Droits |
| --- | --- | --- |
| Visiteur | Non connecté | Voir l'accueil, l'aperçu d'un lien d'invitation, s'inscrire, se connecter |
| Utilisateur | Compte créé | Créer des groupes, rejoindre des groupes, gérer son profil |
| Administrateur d'un groupe | Utilisateur qui a créé le groupe | Modifier le groupe, partager et régénérer le lien, retirer un participant, lancer ou annuler le tirage, supprimer le groupe |
| Participant | Membre d'un groupe (l'administrateur en est un) | Voir le groupe, éditer ses idées cadeaux, ouvrir son cadeau, quitter le groupe avant le tirage |

Persona de conception : Camille, 22 ans, organise le Secret Santa de sa bande de 10 amis depuis son téléphone et veut que personne n'ait besoin d'expliquer quoi que ce soit.

## 3. Principes produit

1. Un seul chemin évident par écran : une action principale, le reste est secondaire.
2. Le tirage est un moment de magie : la révélation est soignée, pas une simple ligne de texte.
3. La confidentialité n'est pas négociable : le serveur n'expose jamais les paires.
4. Pas de piège : chaque action irréversible a une confirmation claire.
5. Accessible : contrastes AA, cibles tactiles de 44 px minimum, animations désactivables.

## 4. Parcours utilisateur

### P1 — Créer son compte (S02)

1. Le visiteur ouvre l'application (S01) et touche “Create account”.
2. Il saisit un pseudo, un mot de passe (jauge de force visible), confirme le mot de passe, ajoute une photo de profil (facultative, recadrage rond).
3. Il valide : le compte est créé, il est connecté, et arrive sur “My Secret Santas” (S04, état vide).

### P2 — Créer un groupe et inviter (S05, S06b)

1. Depuis S04, l'utilisateur touche “New Secret Santa”.
2. Il renseigne le nom du groupe, le montant maximum conseillé, la date d'échange (facultative), un message d'accueil (facultatif), un thème de couleur.
3. À la création, il arrive dans la salle d'attente en tant qu'administrateur. Un bouton “Invite” copie ou partage le lien `https://<domaine>/join/<code>`.

### P3 — Rejoindre via un lien (S08)

1. Une personne ouvre le lien. Non connectée, elle voit l'aperçu (nom du groupe, administrateur, nombre de participants) avec “Create account” et “Log in”. Après connexion ou inscription, elle revient automatiquement sur le lien.
2. Connectée, elle voit “Join this Secret Santa” avec un champ “Display name in this group” (prérempli avec son pseudo).
3. Elle valide : elle est dans la salle d'attente, visible de tous.

### P4 — Lancer le tirage (S07)

1. L'administrateur voit la liste des participants et le compteur. Le bouton “Start the draw” est actif à partir de 3 participants.
2. Il confirme dans une fenêtre : “Nobody can join after this. The draw is final, though you can cancel it if you need to.”
3. Le serveur tire au sort. Tous les écrans ouverts basculent en scène « cadeau » en moins de 6 secondes.

### P5 — Ouvrir son cadeau (S09, S10, S11)

1. Le participant voit un cadeau fermé plein écran, sur fond de neige légère.
2. Il touche le cadeau : animation d'ouverture, confettis, une carte se retourne.
3. La carte affiche la photo et le nom de la personne tirée, rappelle le montant maximum, et montre ses idées cadeaux.
4. Le participant peut fermer et revenir plus tard : “See my draw again” réaffiche la carte.

### P6 — Gérer le groupe (S06b, S12, S13)

L'administrateur peut, avant le tirage : modifier les informations, régénérer le lien, retirer un participant. Après le tirage : suivre combien de personnes ont ouvert leur cadeau, annuler le tirage (avec confirmation) ou supprimer le groupe.

## 5. Règles de gestion

| Code | Règle |
| --- | --- |
| RG1 | Un pseudo est unique sans tenir compte des majuscules, 3 à 20 caractères parmi lettres, chiffres, point, tiret, tiret bas. |
| RG2 | Mot de passe : 10 caractères minimum, jauge de force, refus des mots de passe trop faibles (score zxcvbn inférieur à 3). Stocké uniquement sous forme de hash Argon2id. |
| RG3 | Photo de profil facultative : JPEG, PNG ou WebP, 5 Mo maximum, recadrée en carré, convertie en WebP, métadonnées supprimées. À défaut, avatar généré avec l'initiale. |
| RG4 | Un groupe a deux états : `open` (inscriptions ouvertes) et `drawn` (tirage effectué). |
| RG5 | Seul l'administrateur modifie le groupe, retire un participant, régénère le lien, lance ou annule le tirage, supprime le groupe. |
| RG6 | L'administrateur est automatiquement participant à la création du groupe. |
| RG7 | Un utilisateur ne peut être membre qu'une fois d'un même groupe. Maximum 50 participants par groupe. |
| RG8 | Le lien d'invitation contient un code aléatoire non devinable (au moins 64 bits). Il reste valable tant que le groupe est `open` et qu'il n'a pas été régénéré. Régénérer invalide l'ancien lien. |
| RG9 | On ne peut pas rejoindre un groupe `drawn`. Le lien affiche “The draw has already happened”. |
| RG10 | Le tirage demande au moins 3 participants. |
| RG11 | Le tirage forme un cycle unique : chaque participant offre à exactement une personne et reçoit d'exactement une personne ; personne ne se tire soi-même. |
| RG12 | Le tirage est calculé et enregistré côté serveur, dans une transaction. Les paires ne sont renvoyées que par la route de révélation, et seulement à leur donneur. |
| RG13 | L'administrateur ne peut voir ni les paires, ni qui a tiré qui. Il voit seulement le nombre de participants ayant ouvert leur cadeau. |
| RG14 | Un participant peut quitter un groupe `open`. Dans un groupe `drawn`, il ne peut plus quitter : l'administrateur doit d'abord annuler le tirage. |
| RG15 | L'administrateur peut annuler le tirage : les paires sont supprimées, les cadeaux se referment, le groupe repasse `open`. Tous les participants voient un message “The draw was cancelled”. |
| RG16 | Le montant maximum est conseillé, jamais contrôlé. Il est exprimé en euros, de 1 à 1 000, ou absent. |
| RG17 | Les idées cadeaux d'un participant sont visibles uniquement par la personne qui l'a tiré. |
| RG18 | Suppression de compte : si l'utilisateur administre un groupe `open`, l'administration passe au membre le plus ancien (ou le groupe est supprimé s'il est seul). Dans un groupe `drawn`, il reste sous la forme « Utilisateur supprimé » pour ne pas casser le tirage. |
| RG19 | Un utilisateur peut administrer 20 groupes au maximum. |
| RG20 | Toutes les routes de groupe vérifient que l'utilisateur est membre (ou administrateur selon l'action) : sinon réponse 404, pour ne pas révéler l'existence du groupe. |

## 6. Spécifications fonctionnelles

Légende des phases : **MVP** = version 1.0, **V1** = juste après, **V2** = plus tard.

### 6.1 Comptes

| ID | Fonctionnalité | Critères d'acceptation | Phase |
| --- | --- | --- | --- |
| F01 | Inscription | Pseudo, mot de passe, confirmation, photo facultative ; erreurs claires (pseudo pris, mot de passe faible, fichier invalide) ; connexion automatique après succès | MVP |
| F02 | Connexion et déconnexion | Pseudo + mot de passe ; session de 30 jours dans un cookie sécurisé ; message générique en cas d'erreur (“Wrong username or password”) ; limitation à 5 essais par minute | MVP |
| F03 | Profil | Changer la photo, le mot de passe ; voir son pseudo (non modifiable au MVP) | MVP |
| F04 | Suppression de compte | Confirmation par saisie du mot de passe ; règle RG18 | MVP |
| F05 | Récupération d'accès | Code de récupération à usage unique remis à l'inscription pour réinitialiser le mot de passe | V1 |

### 6.2 Groupes et invitations

| ID | Fonctionnalité | Critères d'acceptation | Phase |
| --- | --- | --- | --- |
| F10 | Créer un groupe | Nom (2 à 60 caractères), montant maximum, date d'échange, message (280 caractères), thème de couleur ; l'administrateur est participant | MVP |
| F11 | Lien d'invitation | Bouton copier, bouton partager (Web Share API si disponible), régénération avec confirmation | MVP |
| F12 | Aperçu public du lien | Nom du groupe, pseudo de l'administrateur, nombre de participants, date d'échange et budget (phase 7, D42) ; aucune autre donnée | MVP |
| F13 | Rejoindre un groupe | Nom affiché modifiable (2 à 30 caractères) ; refus propre si groupe `drawn`, plein, ou déjà membre | MVP |
| F14 | Liste des participants | Avatars, noms affichés, badge administrateur ; mise à jour automatique toutes les 5 secondes | MVP |
| F15 | Modifier le groupe | Tous les champs de F10, par l'administrateur, tant que le groupe est `open` ; nom et message modifiables après tirage | MVP |
| F16 | Retirer un participant | L'administrateur retire un membre avant le tirage, avec confirmation | MVP |
| F17 | Quitter un groupe | Avant le tirage, avec confirmation | MVP |
| F18 | Supprimer le groupe | Confirmation en saisissant le nom du groupe | MVP |
| F19 | Mes Secret Santa | Liste des groupes avec statut, nombre de participants, budget ; état vide illustré | MVP |

### 6.3 Tirage et révélation

| ID | Fonctionnalité | Critères d'acceptation | Phase |
| --- | --- | --- | --- |
| F20 | Lancer le tirage | Actif à partir de 3 participants ; confirmation ; transaction unique ; règles RG10 à RG12 | MVP |
| F21 | Changement d'état de l'application | Tous les participants voient la scène « cadeau » après le tirage, sans recharger la page (polling toutes les 5 secondes, rafraîchissement au retour sur l'onglet) | MVP |
| F22 | Scène cadeau et animation d'ouverture | Cadeau fermé plein écran, neige légère, ouverture au toucher, confettis, carte retournée ; respecte `prefers-reduced-motion` | MVP |
| F23 | Carte du tirage | Photo, nom affiché, montant maximum, idées cadeaux de la personne tirée ; bouton “See my draw again” | MVP |
| F24 | Suivi administrateur | “5 of 8 have opened their gift”, sans noms | MVP |
| F25 | Annuler le tirage | Confirmation ; RG15 | MVP |
| F26 | Idées cadeaux | Texte libre de 1 000 caractères maximum, éditable avant et après le tirage ; visible seulement par le donneur (RG17) | MVP |

### 6.4 Évolutions

| ID | Fonctionnalité | Description | Phase |
| --- | --- | --- | --- |
| F30 | Exclusions | L'administrateur interdit des paires (couples, fratries) ; le tirage réessaie jusqu'à 1 000 fois puis explique l'impossibilité | V1 |
| F31 | Messagerie anonyme | Fil à deux sens entre le donneur et son bénéficiaire, sans révéler l'identité du donneur | V1 |
| F32 | Notifications push (PWA) | Tirage lancé, nouveau message anonyme, rappel J-7 et J-1 avant l'échange | V1 |
| F33 | Transfert d'administration | L'administrateur désigne un autre membre | V1 |
| F34 | Reveal final | Le jour de l'échange, jeu de devinette puis révélation du donneur, au choix de l'administrateur | V2 |
| F35 | Réutiliser un groupe | Dupliquer le groupe de l'an dernier, éviter de retirer la même paire | V2 |
| F36 | Invité sans compte | Rejoindre avec un simple prénom, sans mot de passe | V2 |

## 7. Écrans (inventaire)

Cible d'écran : mobile 390 × 844 en priorité, déclinaison tablette et bureau (contenu centré, largeur maximale 480 px pour l'interface principale). Chaque écran existe en clair et en sombre. Les états à réaliser sont indiqués. Il n'y a pas de maquettes Figma : la référence visuelle est `docs/design-log.md` (décisions) et les captures jointes aux PR.

| ID | Écran | Contenu | États à réaliser |
| --- | --- | --- | --- |
| S01 | Accueil (visiteur) | Logo, accroche « Your group's Secret Santa, sorted. » (provisoire, à réécrire dans la voix de 19.3), boutons “Create account” et “Log in”, illustration dessinée pour l'app (pas d'illustration générique de banque d'images) | Clair, sombre |
| S02 | Inscription | Pseudo, mot de passe avec œil et jauge de force, confirmation, zone photo ronde “Add a photo” avec recadrage, bouton “Create my account”, lien “Already have an account?” | Vide, rempli, pseudo déjà pris, mot de passe faible, photo en recadrage, envoi en cours |
| S03 | Connexion | Pseudo, mot de passe, bouton, lien “Create account” | Vide, erreur d'identifiants, trop d'essais |
| S04 | Mes Secret Santa | En-tête avec avatar, cartes de groupes (nom, pile d'avatars, badge “Open” ou “Drawn”, budget, date), bouton flottant “+” | Vide illustré, un groupe, plusieurs groupes, chargement |
| S05 | Créer un Secret Santa | Nom, montant maximum conseillé avec curseur et champ, date d'échange, message, thème de couleur (3 pastilles : “Christmas red”, “Pine”, “Graphite”), bouton “Create” | Vide, erreurs de champ, envoi en cours |
| S06 | Salle d'attente (participant) | Nom du groupe, infos (budget, date, message), liste des participants avec avatars, bouton “Invite”, carte “My gift ideas”, statut “Waiting for the draw” | Seul, plusieurs participants, édition des idées |
| S06b | Salle d'attente (administrateur) | Comme S06 plus : menu Modifier, régénérer le lien, retirer un participant (icône par ligne), bouton principal “Start the draw” inactif sous 3 participants avec explication | Moins de 3, 3 ou plus, long groupe (scroll) |
| S07 | Confirmation du tirage | Fenêtre : récapitulatif (nombre de participants), avertissement, boutons “Cancel” et “Start” | Chargement, erreur |
| S08 | Rejoindre un groupe (/join/code) | Aperçu du groupe, administrateur, nombre de participants ; visiteur : boutons de compte ; connecté : champ “Display name” et “Join” | Visiteur, connecté, déjà membre, groupe tiré, groupe plein, lien invalide |
| S09 | Cadeau fermé | Plein écran à la couleur du thème, neige légère, grand cadeau qui oscille doucement, texte “Your Secret Santa is ready”, “Tap to open” | Clair, sombre, mouvement réduit |
| S10 | Ouverture | Séquence : couvercle qui s'ouvre, confettis, flash chaud, carte qui sort | Images clés de l'animation (4 à 6) |
| S11 | Carte du tirage | Carte retournée : grande photo, nom affiché, “You're giving a gift to…”, montant maximum, idées cadeaux, bouton “Got it” | Avec et sans photo, avec et sans idées |
| S12 | Groupe après tirage | Statut “Draw done”, bouton “See my draw again”, liste des participants ; administrateur : progression “5 of 8 have opened”, bouton “Cancel the draw” en zone discrète | Participant, administrateur, tous ont ouvert |
| S13 | Réglages du groupe (administrateur) | Champs de S05 modifiables, lien d'invitation, zone danger “Delete group” | Avant tirage, après tirage (champs verrouillés) |
| S14 | Profil et compte | Avatar modifiable, pseudo, changer le mot de passe, déconnexion, zone danger “Delete my account” | Standard, modale de suppression |
| S15 | États d'erreur | Lien invalide, groupe introuvable (404), session expirée, erreur réseau | Un écran par cas |
| S16 | Modales de confirmation | Retirer un participant, quitter, annuler le tirage, supprimer le groupe, régénérer le lien | Une modale par cas, titre + conséquence + boutons |

Composants d'interface (dans `web/src/components/ui/`) : bouton (primaire, secondaire, danger, fantôme, désactivé, chargement), champ de texte (normal, focus, erreur, désactivé), jauge de mot de passe, carte de groupe, ligne de participant, avatar (taille S, M, L, pile), badge de statut, modale, toast, curseur de budget, pastille de thème, en-tête de page, barre de progression.

**Langue de l'interface : anglais.** Tous les textes affichés (boutons, erreurs, e-mails éventuels, scène cadeau, métadonnées) sont en anglais ; ce cahier reste en français. Les libellés entre guillemets anglais ci-dessus sont des exemples à réécrire dans la voix de 19.3. Textes (micro-copie) : anglais, adresse directe, ton chaleureux et court. Exemples : “Your Secret Santa is ready”, “Nobody can join after the draw”, “Shh. Keep it secret until the big day.”.

## 8. Direction design

**Mots-clés** : sobre, aéré, translucide, chaleureux. Le guide est celui d'Apple (Human Interface Guidelines, version iOS 26 et son langage « Liquid Glass » pour les surfaces translucides), avec l'esprit de Noël apporté uniquement par des touches de rouge. Aucun indigo ni ambre dans l'application. Cette direction est un choix assumé, pas un réglage par défaut : les règles de la section 19 (garde-fous anti-slop) s'appliquent à toute la section 8 et priment en cas de doute.

### 8.1 Principes Apple à suivre

- **Clarté et déférence** : le contenu passe avant l'interface ; peu de bordures, beaucoup d'espace blanc.
- **Grands titres** : titre d'écran en grand format qui se réduit au défilement (comportement des « large titles » d'iOS).
- **Listes groupées** : participants, réglages et profil s'affichent en blocs arrondis séparés par de fines lignes (style Réglages d'iOS).
- **Feuilles modales, avec parcimonie** : seules les confirmations courtes (S16) et le choix d'une photo s'ouvrent en feuille. La création (S05), l'édition (S13) et le profil (S14) sont de vraies pages. Pas de fenêtre centrée.
- **Barres translucides, deux seulement** : la barre de navigation haute et la barre d'actions basse ont un flou d'arrière-plan (`backdrop-filter`) parce que le contenu défile dessous. Aucune autre surface n'est floutée ni en verre dépoli.
- **Contrôles familiers** : interrupteurs, contrôles segmentés, champs arrondis avec libellé flottant, boutons pleins de 50 px de haut.
- **Cibles tactiles** : 44 px minimum, zones sûres respectées (encoche et barre d'accueil).
- **Retours** : légère vibration sur les actions clés quand le navigateur le permet (`navigator.vibrate`), ressorts doux pour les animations.
- **Une action principale par écran**, en bas, à portée de pouce.

### 8.2 Palette : neutres Apple et rouge Noël

| Rôle | Clair | Sombre |
| --- | --- | --- |
| Fond de l'application | #F2F2F7 | #000000 |
| Surface (cartes, listes) | #FFFFFF | #1C1C1E |
| Surface secondaire | #E5E5EA | #2C2C2E |
| Texte principal | #1C1C1E | #FFFFFF |
| Texte secondaire | #6C6C70 | #98989F |
| Séparateurs | #D1D1D6 | #38383A |
| **Rouge Noël (couleur d'accent)** | #C8102E | #FF453A |
| Rouge Noël, état pressé | #A60D26 | #E0382F |
| Rouge Noël, fond léger | #FDECEF | #3A1418 |
| Succès | #34C759 | #30D158 |
| Danger | #D70015 | #FF453A |

Règles d'usage du rouge, pour garder l'esprit « touches » et pas un écran tout rouge :

- Boutons principaux, interrupteurs activés, curseur de budget, pastille “Drawn”, lien d'invitation.
- Le cadeau de la scène S09 : boîte blanc cassé avec ruban rouge ; fond de l'écran en dégradé très doux du blanc ou du noir vers un rouge sombre. C'est le seul dégradé de l'application ; aucun dégradé sur un texte, un bouton ou une carte.
- Jamais en grande surface de texte : le texte reste noir ou blanc.
- Le danger (suppression, annulation) se distingue du rouge Noël par un libellé explicite et une icône, jamais par la couleur seule, car les deux rouges sont proches.

Vérifier chaque paire texte et fond au contraste AA (4,5 pour le texte courant) : le texte blanc sur #C8102E atteint environ 5,9, valeur vérifiée par un test de contraste sur les jetons (phase 5).

### 8.3 Thèmes de groupe

Le champ `theme` du groupe change seulement la couleur d'accent et la scène cadeau :

| Valeur | Nom | Accent clair | Accent sombre |
| --- | --- | --- | --- |
| `red` (défaut) | Rouge Noël | #C8102E | #FF453A |
| `pine` | Vert sapin | #1F6B45 | #3DDC84 |
| `graphite` | Graphite | #3A3A3C | #AEAEB2 |

### 8.4 Typographie

- Interface : police système d'Apple (`-apple-system, "SF Pro", system-ui`), choix délibéré lié à la direction Apple. Hors appareils Apple, repli sur **Public Sans** auto-hébergée (pas Inter, Roboto ni Arial). Taille de base 17 px comme sur iOS, 15 px pour le secondaire, 13 px pour les légendes.
- Grands titres : 34 px en graisse semi-grasse ; titres de section 22 px.
- Voix de l'application (nom du groupe en grand, “Your Secret Santa is ready”, nom de la personne tirée, titres des états vides) : serif à caractère, **Young Serif** (repli : « New York » sur Apple). Ce n'est pas du texte courant : un seul usage par écran. Pas de Fraunces ni de Space Grotesk, choisis trop souvent par défaut.
- Le couple police système plus serif festif est confirmé ou remplacé à l'étape des cinq directions (section 19.4), avec la raison notée dans le journal de design.
- Interlignage 1,3 pour le texte courant ; pas de texte justifié ; pas plus de deux graisses par écran.

### 8.5 Formes, profondeur, icônes

- Rayons étagés selon le rôle, pas un rayon unique : 10 px champs, 14 px boutons, 22 px feuilles et grandes surfaces, cercle pour les avatars, pastille complète pour les badges. Coins « continus » (effet squircle).
- Peu de cartes : participants, réglages et profil sont des listes groupées (lignes séparées par un filet), pas des cartes empilées. Seule la carte de groupe (S04) et la carte du tirage (S11) sont de vraies cartes. Jamais de carte dans une carte.
- Profondeur par superposition et teinte de surface plutôt que par ombres. Une seule ombre très douce (opacité 8 à 12 %) pour la feuille modale et la carte du tirage.
- Icônes : jeu de traits fins proche de SF Symbols, toujours accompagnées d'un libellé texte sauf pour les actions universelles (fermer, retour) ; aucun emoji comme icône (Lucide à l'écran, libre de droits).
- Avatars en cercle avec fin contour blanc ; pile d'avatars chevauchés dans les cartes de groupe.

### 8.6 Mouvement

- Le mouvement sert à expliquer un changement d'état, jamais à décorer : pas d'apparition « fondu vers le haut avec décalage » sur les listes. Transitions de page de 250 à 350 ms avec courbe à ressort (`stiffness 300, damping 30` dans Framer Motion).
- Scène cadeau : flocons discrets en CSS, cadeau qui oscille de 2 degrés, ouverture en 1,2 seconde, confettis rouge, blanc et argent (canvas-confetti).
- Passage de la salle d'attente à la scène cadeau : la feuille du groupe se réduit, un voile translucide monte, le cadeau apparaît en ressort.
- Tout mouvement décoratif est coupé si `prefers-reduced-motion` est actif : fondu simple à la place.

### 8.7 Composants d'interface à réaliser

Barre de navigation translucide avec grand titre, barre d'actions basse, feuille modale avec poignée, liste groupée (ligne, ligne avec chevron, ligne avec interrupteur), contrôle segmenté, interrupteur, champ avec libellé flottant, jauge de mot de passe, curseur de budget, bouton plein rouge (normal, pressé, désactivé, chargement), bouton secondaire gris, bouton danger.

## 9. Choix techniques

### 9.1 Pile retenue

| Couche | Choix | Raison |
| --- | --- | --- |
| Interface | **Next.js 15 (App Router) + TypeScript** | Rendu moderne, routes simples, PWA possible, très bon écosystème d'animation |
| Style | **Tailwind CSS 4 + primitives Radix, composants habillés sur mesure** | Accessibilité de Radix ; shadcn/ui sert de point de départ uniquement : aucun composant n'est livré avec son style d'origine (couleur primaire, rayons, ombres et `Card` remplacés par les jetons de la section 8) |
| Animations | **Framer Motion** + canvas-confetti | Scène cadeau, transitions de page |
| Données côté interface | TanStack Query, react-hook-form, zod | Cache, polling toutes les 5 secondes, validation de formulaires |
| Icônes | lucide-react | Cohérence visuelle |
| API | **FastAPI (Python 3.12)** + Pydantic v2 | Typage fort, documentation OpenAPI automatique |
| ORM et migrations | SQLAlchemy 2.0 + Alembic | Contraintes SQL et migrations versionnées |
| Base SQL | **PostgreSQL 16** | Contraintes d'unicité et de validité (voir section 11) ; SQLite pour les tests unitaires seulement si nécessaire |
| Mots de passe | argon2-cffi (Argon2id) | Standard actuel de hachage |
| Images | Pillow | Validation, recadrage, conversion WebP |
| Limitation de débit | slowapi | Protection de la connexion et des invitations |
| Tests | pytest + httpx (API), Vitest + Testing Library (interface), Playwright (bout en bout) | Couverture des trois niveaux |
| Déploiement | Docker Compose (db, api, web) sur le VPS existant, derrière son Traefik partagé (`santa.lucaszivan.app`) | HTTPS automatique déjà en place, une seule origine (`/api` routé vers l'API par Traefik) |

### 9.2 Pourquoi Next.js pour un rendu moderne et épuré

| Option | Rendu et animations | Complexité | Verdict |
| --- | --- | --- | --- |
| Next.js + Tailwind + shadcn/ui | Excellent, composants prêts et accessibles | Moyenne | **Retenu** |
| SvelteKit | Excellent, animations natives très simples | Moyenne, écosystème plus petit | Bonne alternative |
| React + Vite (sans Next) | Identique à Next pour l'interface | Faible, mais pas de rendu serveur | Possible, sans avantage ici |
| Jinja + HTMX (tout en Python) | Correct, animations limitées | Faible | Trop limité pour la scène cadeau |

L'interface et l'API sont deux services séparés ; Next.js transmet `/api/*` vers FastAPI (réécriture), ce qui donne une seule origine : pas de CORS, cookies simples.

### 9.3 Authentification

- Sessions côté serveur : un jeton aléatoire de 256 bits est donné au navigateur dans un cookie `HttpOnly`, `Secure`, `SameSite=Lax` ; seule son empreinte SHA-256 est stockée en base. Durée 30 jours, révocable à la déconnexion.
- Protection CSRF : cookie `SameSite=Lax`, corps JSON uniquement (sauf envoi de photo), en-tête `X-Requested-With` exigé sur les requêtes qui modifient des données.

### 9.4 Contrat entre interface et API

L'API publie son schéma OpenAPI (`/api/openapi.json`). L'interface génère ses types avec `openapi-typescript` : `pnpm gen:api` produit `web/src/lib/api-types.ts`. Le contrat (types, migration, routes) est écrit en premier à chaque phase, avant le travail en parallèle.

## 10. Architecture et structure du dépôt

```
santa-planner/                 (racine du dépôt)
├── docs/
│   ├── cahier-des-charges.md
│   └── phase-N.md               (tableau d'avancement, tenu par le pilote)
├── TASKS.md
├── docker-compose.yml
├── CLAUDE.md
├── deploy/                    (compose.yml de production, deploy.sh)
├── scripts/                   (check-slop.sh, backup.sh, smoke.sh)
├── .github/workflows/ci.yml
├── api/
│   ├── pyproject.toml
│   ├── alembic.ini
│   ├── alembic/versions/
│   └── app/
│       ├── main.py
│       ├── core/        (config.py, db.py, security.py, errors.py, ratelimit.py)
│       ├── models/      (user.py, session.py, group.py, member.py, assignment.py)
│       ├── schemas/     (auth.py, group.py, member.py, reveal.py)
│       ├── routers/     (auth.py, me.py, groups.py, invites.py)
│       ├── services/    (draw.py, avatars.py, invites.py, accounts.py)
│       └── tests/
└── web/
    ├── package.json
    ├── src/
    │   ├── app/
    │   │   ├── (public)/        (page.tsx accueil, login, register, join/[code])
    │   │   └── (app)/           (groups/page.tsx, groups/new, groups/[id], settings)
    │   ├── components/          (ui/ shadcn, group/, reveal/, auth/, layout/)
    │   ├── messages/            (en.json : tous les textes d'interface)
    │   ├── lib/                 (api.ts, api-types.ts, session.ts, format.ts)
    │   └── styles/              (tokens.css, globals.css)
    └── tests/                   (unit/ et e2e/)
```

## 11. Modèle de données (PostgreSQL)

```sql
CREATE EXTENSION IF NOT EXISTS citext;
CREATE TYPE group_status AS ENUM ('open', 'drawn');

CREATE TABLE users (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  pseudo        citext NOT NULL UNIQUE CHECK (pseudo ~ '^[A-Za-z0-9._-]{3,20}$'),
  password_hash text NOT NULL,
  avatar_path   text,
  created_at    timestamptz NOT NULL DEFAULT now(),
  last_login_at timestamptz,
  deleted_at    timestamptz
);

CREATE TABLE sessions (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash  char(64) NOT NULL UNIQUE,
  user_agent  text,
  created_at  timestamptz NOT NULL DEFAULT now(),
  expires_at  timestamptz NOT NULL
);

CREATE TABLE groups (
  id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_id         uuid NOT NULL REFERENCES users(id),
  name             varchar(60) NOT NULL CHECK (char_length(name) >= 2),
  description      varchar(280),
  max_budget_euros integer CHECK (max_budget_euros BETWEEN 1 AND 1000),
  exchange_date    date,
  theme            varchar(12) NOT NULL DEFAULT 'red' CHECK (theme IN ('red', 'pine', 'graphite')),
  invite_code      varchar(16) NOT NULL UNIQUE,
  status           group_status NOT NULL DEFAULT 'open',
  drawn_at         timestamptz,
  draw_cancelled_at timestamptz,                -- dernier tirage annulé (RG15) : message affiché à tous
  created_at       timestamptz NOT NULL DEFAULT now(),
  updated_at       timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE group_members (
  group_id     uuid NOT NULL REFERENCES groups(id) ON DELETE CASCADE,
  user_id      uuid NOT NULL REFERENCES users(id),
  display_name varchar(30) NOT NULL CHECK (char_length(display_name) >= 2),
  wishlist     varchar(1000),
  joined_at    timestamptz NOT NULL DEFAULT now(),
  opened_at    timestamptz,
  PRIMARY KEY (group_id, user_id)
);

CREATE TABLE assignments (
  group_id    uuid NOT NULL,
  giver_id    uuid NOT NULL,
  receiver_id uuid NOT NULL,
  created_at  timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (group_id, giver_id),                 -- chacun donne une seule fois
  UNIQUE (group_id, receiver_id),                   -- chacun est tiré une seule fois
  CHECK (giver_id <> receiver_id),                  -- personne ne se tire soi-même
  FOREIGN KEY (group_id, giver_id)    REFERENCES group_members(group_id, user_id) ON DELETE CASCADE,
  FOREIGN KEY (group_id, receiver_id) REFERENCES group_members(group_id, user_id) ON DELETE CASCADE
);

CREATE INDEX idx_members_user ON group_members(user_id);
CREATE INDEX idx_groups_admin ON groups(admin_id);
```

Les contraintes de `assignments` garantissent en base les règles RG11 : un donneur unique, un bénéficiaire unique, aucun auto-tirage. Évolutions V1 : table `group_exclusions(group_id, user_a, user_b)` et table `anon_messages`.

## 12. API

Préfixe `/api`. JSON sauf l'inscription et l'envoi de photo (multipart). Format d'erreur unique :

```json
{ "error": { "code": "PSEUDO_TAKEN", "message": "That username is taken. Try adding a number." } }
```

### 12.1 Routes

| ID | Méthode et chemin | Rôle | Accès | Réponses principales |
| --- | --- | --- | --- | --- |
| R01 | `POST /auth/register` | Créer un compte (pseudo, mot de passe, photo facultative) et ouvrir une session | Public | 201 `User` ; 409 `PSEUDO_TAKEN` ; 422 `WEAK_PASSWORD`, `INVALID_IMAGE` |
| R02 | `POST /auth/login` | Ouvrir une session | Public | 200 `User` ; 401 `BAD_CREDENTIALS` ; 429 |
| R03 | `POST /auth/logout` | Fermer la session | Connecté | 204 |
| R04 | `GET /auth/me` | Utilisateur courant | Connecté | 200 `User` ; 401 |
| R05 | `PUT /me/avatar` | Changer la photo | Connecté | 200 `User` ; 422 `INVALID_IMAGE` |
| R06 | `PUT /me/password` | Changer le mot de passe | Connecté | 204 ; 401 ; 422 |
| R07 | `DELETE /me` | Supprimer le compte (mot de passe requis) | Connecté | 204 |
| R10 | `GET /groups` | Mes groupes | Connecté | 200 `GroupSummary[]` |
| R11 | `POST /groups` | Créer un groupe | Connecté | 201 `GroupDetail` ; 409 `TOO_MANY_GROUPS` |
| R12 | `GET /groups/{id}` | Détail du groupe et des participants | Membre | 200 `GroupDetail` ; 404 |
| R13 | `PATCH /groups/{id}` | Modifier le groupe | Administrateur | 200 `GroupDetail` ; 409 `GROUP_LOCKED` |
| R14 | `DELETE /groups/{id}` | Supprimer le groupe | Administrateur | 204 |
| R15 | `POST /groups/{id}/invite/regenerate` | Nouveau code d'invitation | Administrateur | 200 `{ invite_code }` |
| R16 | `GET /invites/{code}` | Aperçu public | Public | 200 `InvitePreview` ; 404 `INVITE_INVALID` |
| R17 | `POST /invites/{code}/join` | Rejoindre (nom affiché) | Connecté | 200 `GroupDetail` ; 409 `ALREADY_MEMBER`, `GROUP_DRAWN`, `GROUP_FULL` |
| R18 | `PATCH /groups/{id}/me` | Modifier mon nom affiché et mes idées cadeaux | Membre | 200 `Member` |
| R19 | `DELETE /groups/{id}/members/{user_id}` | Retirer un participant, ou quitter si `user_id` est soi-même | Administrateur ou soi-même | 204 ; 409 `GROUP_DRAWN`, `ADMIN_CANNOT_LEAVE` |
| R20 | `POST /groups/{id}/draw` | Lancer le tirage | Administrateur | 200 `GroupDetail` ; 409 `NOT_ENOUGH_MEMBERS`, `GROUP_DRAWN` |
| R21 | `POST /groups/{id}/draw/cancel` | Annuler le tirage | Administrateur | 200 `GroupDetail` ; 409 `GROUP_NOT_DRAWN` |
| R22 | `POST /groups/{id}/reveal` | Ouvrir son cadeau : renvoie la personne tirée et enregistre l'ouverture (idempotent) | Membre | 200 `Reveal` ; 409 `GROUP_NOT_DRAWN` |

### 12.2 Schémas principaux

```text
User            { id, pseudo, avatar_url | null }
Member          { user_id, display_name, avatar_url | null, is_admin, has_wishlist }
GroupSummary    { id, name, status, theme, max_budget_euros | null, exchange_date | null,
                  member_count, member_preview_avatars[] }
GroupDetail     { id, name, description, status, theme, max_budget_euros, exchange_date,
                  invite_code (administrateur seulement), is_admin, members[Member],
                  my_wishlist, drawn_at | null,
                  opened_count (administrateur seulement, après tirage),
                  draw_cancelled_at | null }
InvitePreview   { group_name, admin_pseudo, member_count, status, theme }
Reveal          { receiver: { user_id, display_name, avatar_url | null },
                  receiver_wishlist | null, max_budget_euros | null }
```

Codes transverses : `VALIDATION_ERROR` (422), `NOT_AUTHENTICATED` (401), `CSRF_HEADER_MISSING` (403, en-tête `X-Requested-With` absent sur une requête qui modifie), `ADMIN_ONLY` (403, membre non administrateur), `GROUP_NOT_FOUND` (404, RG20), `RATE_LIMITED` (429). Messages en anglais, dans la voix de 19.3.

Règle de sécurité : aucune autre route que R22 ne renvoie un bénéficiaire, et R22 ne renvoie que celui de l'utilisateur appelant. `GroupDetail.members` ne contient jamais les idées cadeaux des autres.

## 13. Algorithme du tirage

```python
# api/app/services/draw.py
import secrets
from uuid import UUID

class NotEnoughMembers(Exception): ...

def draw_cycle(member_ids: list[UUID]) -> dict[UUID, UUID]:
    """Retourne {donneur: bénéficiaire} formant un cycle unique.

    Mélange cryptographique des membres, puis chaque membre offre au suivant
    dans l'ordre mélangé (le dernier offre au premier). Garanties :
    - chacun donne exactement une fois et reçoit exactement une fois ;
    - personne ne se tire soi-même ;
    - distribution uniforme sur les cycles possibles.
    """
    if len(member_ids) < 3:
        raise NotEnoughMembers
    order = list(member_ids)
    secrets.SystemRandom().shuffle(order)
    return {order[i]: order[(i + 1) % len(order)] for i in range(len(order))}
```

Exécution dans le service `launch_draw(group_id, admin_id)` : transaction, verrou `SELECT ... FOR UPDATE` sur la ligne du groupe, vérification du statut `open` et du nombre de membres, insertion des lignes de `assignments`, passage à `drawn` avec `drawn_at`. En cas d'échec, tout est annulé. Un test vérifie, sur 1 000 tirages de 3 à 50 membres, les trois garanties ci-dessus. Pour F30 (exclusions, V1) : même fonction dans une boucle de 1 000 essais avec contrôle des paires interdites.

## 14. Exigences non fonctionnelles

| Domaine | Exigence |
| --- | --- |
| Sécurité | Hash Argon2id ; jetons de session de 256 bits ; cookies `HttpOnly Secure SameSite=Lax` ; limitation de débit : 5 connexions par minute par IP, 20 jointures par minute par IP ; vérification d'appartenance sur chaque route de groupe (RG20) ; aucune donnée secrète dans les journaux |
| Confidentialité | Aucun endpoint ne liste les paires ; l'administrateur n'a aucun accès privilégié aux tirages (RG13) ; code d'invitation de 64 bits minimum |
| Photos | Validation du contenu réel (pas seulement l'extension), recadrage carré 256 px et miniature 64 px en WebP, métadonnées supprimées, nom de fichier aléatoire, stockage dans un volume hors du code |
| RGPD | Données collectées : pseudo, hash du mot de passe, photo facultative, groupes et idées cadeaux ; aucune adresse e-mail ; suppression du compte en un geste (RG18) ; mention d'information et politique de confidentialité courte, page publique `/privacy` liée depuis S01, S02 et S14 |
| Performance | Réponse API sous 200 ms au 95e centile hors envoi de photo ; premier affichage de la salle d'attente sous 2 s sur 4G ; animation à 60 images par seconde |
| Disponibilité | Sauvegarde quotidienne de la base ; redémarrage automatique des conteneurs |
| Accessibilité | WCAG 2.1 AA : contrastes, focus visible, cibles de 44 px, étiquettes de champs, navigation clavier complète, `prefers-reduced-motion`, textes alternatifs des avatars |
| Langue | Interface et messages d'erreur de l'API en anglais ; `<html lang="en">` ; textes d'interface uniquement dans `web/src/messages/en.json` (voir Q9) |
| Compatibilité | Safari iOS 16+, Chrome Android récent, navigateurs bureau récents |
| Observabilité | Journal structuré, identifiant de requête, route `/api/health` |
| Robustesse d'usage | Aucune action silencieusement sans effet : chaque bouton a un état de chargement, d'erreur et de réussite ; les parcours de la section 15 passent en vrai navigateur, pas seulement en test unitaire |
| Maintenabilité | `README` (installation, lancement, tests, déploiement), `.env.example` complet, dépendances figées par verrou, migrations versionnées |

## 15. Tests et commandes de vérification

Commandes à exécuter avant chaque fusion de branche (à copier dans les agents `worker` et `reviewer`) :

```bash
# Anti-slop (racine)
scripts/check-slop.sh

# API (depuis api/)
ruff check . && ruff format --check . && mypy app && pytest -q

# Interface (depuis web/)
pnpm lint && pnpm typecheck && pnpm test --run && pnpm build

# Bout en bout (racine, services lancés par docker compose)
pnpm --dir web playwright test
```

Tests obligatoires :

| Niveau | Cas |
| --- | --- |
| Unitaire API | Algorithme de tirage (garanties RG11) ; politique de mot de passe ; validation et conversion d'images ; génération de codes d'invitation |
| API | Inscription, connexion, limitation de débit ; création, jointure et refus de jointure (groupe tiré, plein, déjà membre) ; droits administrateur ; `reveal` ne renvoie que le bénéficiaire de l'appelant ; annulation du tirage ; suppression de compte (RG18) |
| Base | Les contraintes de `assignments` refusent un auto-tirage et un bénéficiaire en double |
| Interface | Formulaire d'inscription (validations, jauge), carte de groupe, liste de participants, composant cadeau (état fermé, ouvert, mouvement réduit) |
| Anti-slop | `scripts/check-slop.sh` échoue si le code contient une règle bannie de la section 19.2 (voir 19.5) |
| Bout en bout | Parcours complet à trois utilisateurs : inscription, création, jointures par lien, tirage, ouverture des trois cadeaux, vérification que chacun a un bénéficiaire différent et pas lui-même |

## 16. Découpage en phases (pour le pilote)

Chaque phase : branche dédiée, contrat écrit d'abord (types partagés, migration, routes), puis tâches en clusters aux fichiers disjoints exécutés en parallèle, clôture avec suite complète et relecture. Les clusters ci-dessous ne partagent aucun fichier.

### Phase 1 — Fondations

Objectif : dépôt, Docker, intégration continue, squelettes API et interface, jetons de design.

| Cluster | Fichiers | Tâches |
| --- | --- | --- |
| A — Infrastructure | `docker-compose.yml`, `.github/workflows/ci.yml`, `.env.example`, `scripts/check-slop.sh` | Services db, api, web ; intégration continue lançant les commandes de la section 15 et le script anti-slop (19.5) |
| B — API | `api/pyproject.toml`, `api/app/main.py`, `api/app/core/*` | FastAPI, configuration, connexion base, format d'erreur, `/api/health` |
| C — Interface | `web/package.json`, `web/src/app/layout.tsx`, `web/src/styles/*`, `web/src/components/ui/*`, `docs/design-log.md` | Next.js, Tailwind, Radix, jetons de la section 8, polices, `docs/design-log.md`, page d'accueil S01 |

### Phase 2 — Comptes

Contrat : migration `users` et `sessions` ; routes R01 à R07 ; types `User`.

| Cluster | Fichiers | Tâches |
| --- | --- | --- |
| A — API comptes | `api/app/models/user.py`, `session.py`, `routers/auth.py`, `routers/me.py`, `services/accounts.py`, `core/security.py` | Inscription, connexion, sessions, limitation de débit, suppression de compte |
| B — API photos | `api/app/services/avatars.py`, tests associés | Validation, recadrage, conversion, stockage |
| C — Interface comptes | `web/src/app/(public)/login`, `register`, `web/src/components/auth/*`, `web/src/lib/session.ts` | Écrans S02 et S03, jauge de force, recadrage de photo, garde de session |
| D — Profil | `web/src/app/(app)/settings/*` | Écran S14 |

### Phase 3 — Groupes et invitations

Contrat : migration `groups` et `group_members` ; routes R10 à R19 ; types `GroupSummary`, `GroupDetail`, `InvitePreview`, `Member`.

| Cluster | Fichiers | Tâches |
| --- | --- | --- |
| A — API groupes | `api/app/models/group.py`, `member.py`, `routers/groups.py`, `routers/invites.py`, `services/invites.py` | Création, modification, jointure, retrait, suppression, aperçu public |
| B — Interface liste et création | `web/src/app/(app)/groups/page.tsx`, `groups/new/*`, `web/src/components/group/GroupCard*` | Écrans S04 et S05 |
| C — Interface salle d'attente | `web/src/app/(app)/groups/[id]/*`, `web/src/components/group/Participant*`, `InviteShare*` | Écrans S06, S06b, S13, S16, polling toutes les 5 secondes, carte « My gift ideas » (F26) |
| D — Interface jointure | `web/src/app/(public)/join/[code]/*` | Écrans S08 et S15 |

### Phase 4 — Tirage et révélation

Contrat : migration `assignments` ; routes R20 à R22 ; type `Reveal`.

| Cluster | Fichiers | Tâches |
| --- | --- | --- |
| A — API tirage | `api/app/models/assignment.py`, `services/draw.py`, routes de tirage dans `routers/groups.py` | Algorithme, transaction, annulation, révélation, compteur d'ouvertures |
| B — Interface scène cadeau | `web/src/components/reveal/*`, `web/src/app/(app)/groups/[id]/reveal/*` | Écrans S09, S10, S11, animation, mouvement réduit |
| C — Interface après tirage | `web/src/components/group/DrawStatus*`, `web/src/app/(app)/groups/[id]/` (états tirés) | Écran S12, transition « tirage lancé » (F21), progression administrateur |

Attention : le cluster C de la phase 3 et le cluster C de la phase 4 touchent le même dossier `groups/[id]` ; la phase 4 ne démarre qu'après fusion de la phase 3.

### Phase 5 — Finitions

| Cluster | Fichiers | Tâches |
| --- | --- | --- |
| A — États et retours | Composants existants | États vides, erreurs, toasts ; F26 est livrée en phase 3 avec R18 |
| B — PWA et accessibilité | `web/public/manifest.json`, service worker, audit AA | Installation sur l'écran d'accueil, navigation clavier, contrastes |
| C — Bout en bout | `web/tests/e2e/*` | Parcours à trois utilisateurs, cas d'erreur |

### Phase 6 — Déploiement

VPS existant (`/opt/README.md` du serveur) : code dans `/opt/apps/santa-planner`, stack dans `/opt/forge/stacks/santa-planner`, réseau `proxy` avec alias préfixés `santa-planner-*`, base sur réseau interne, labels Traefik pour `santa.lucaszivan.app`, `deploy/deploy.sh` lancé à la main, sauvegarde quotidienne dans `/opt/backups/santa-planner`, tests de fumée et parcours bout en bout après déploiement. Le pilote déploie lui-même (autorisation de l'utilisateur).

### Après la version 1.0

F05 (code de récupération), F30 (exclusions), F31 (messagerie anonyme), F32 (notifications), F33, puis F34 à F36.

## 17. Définition de « terminé »

Une fonctionnalité est terminée quand : ses critères d'acceptation sont remplis, ses tests passent, les commandes de la section 15 sont vertes, l'écran respecte `docs/design-log.md` et sa capture est jointe à la PR (S01 à S16), aucune règle de gestion RG1 à RG20 n'est violée, et la checklist anti-slop de la section 19.6 est cochée pour l'écran.

La version 1.0 est livrée quand le parcours bout en bout de trois utilisateurs passe sans intervention manuelle sur le serveur de production.

## 18. Hypothèses et questions ouvertes

| N° | Sujet | Hypothèse retenue | À valider |
| --- | --- | --- | --- |
| Q1 | Mot de passe oublié | Aucun e-mail au MVP, donc pas de réinitialisation ; code de récupération en V1 (F05) | Accepter le risque de comptes perdus au MVP |
| Q2 | Révélation | Le serveur détient les paires en clair, mais aucune route ne les expose hors R22 ; un administrateur de la base pourrait les lire | Chiffrement des paires seulement si le niveau de confiance l'exige |
| Q3 | Temps réel | Polling toutes les 5 secondes, suffisant pour des groupes d'amis | SSE ou WebSocket si le délai gêne |
| Q4 | Pseudo | Non modifiable au MVP | Autoriser le changement plus tard |
| Q5 | Administrateur participant | L'administrateur participe toujours (RG6) | Option « J'organise sans participer » en V1 |
| Q6 | Nom de l'application | « Santa Planner », défini en un seul endroit (`en.json`, manifeste) | Tranché : garder le nom provisoire |
| Q7 | Hébergement | VPS existant (OVH) avec Docker Compose derrière son Traefik, domaine `santa.lucaszivan.app`, sauvegarde quotidienne locale (`/opt/backups`) plus restic du serveur | Tranché ; sauvegarde hors serveur à prévoir plus tard |
| Q8 | Limites | 50 participants par groupe, 20 groupes administrés par utilisateur | Ajuster selon l'usage |
| Q9 | Langue et formats | Interface en anglais uniquement ; code des textes isolé dans `web/src/messages/en.json` pour pouvoir traduire plus tard ; dates au format « Dec 24 », montants en euros par défaut | Choisir la devise (€, $, £) et le format de date si le public n'est pas français |

## 19. Garde-fous anti-slop

Le « slop » désigne une interface ou une appli produite sans auteur : elle suit la moyenne de ce que les modèles ont vu, sans décision propre. Cette section transforme les signes connus en règles vérifiables, pour le design (journal de design), le code et le produit. Elle s'applique à tout ce que les agents `worker` et `reviewer` produisent ou relisent.

### 19.1 Principes

1. **Spécificité plutôt que générique** : textes, noms, chiffres et visuels propres à l'appli.
2. **Retenue plutôt que décoration** : pas de glow, de verre, d'ombre ou de mouvement qui n'explique rien.
3. **Décision plutôt que défaut** : chaque choix de police, de couleur, de forme et de mise en page est noté et justifié dans `docs/design-log.md`.
4. **Hiérarchie plutôt que symétrie** : un élément domine chaque écran ; pas de grille de blocs égaux.
5. **Contenu réel plutôt que remplissage** : écrans et données de démonstration avec de vrais prénoms, dates et montants plausibles.
6. **Solidité plutôt que vitrine** : une interface qui tient sous un usage réel (erreurs, lenteur, doubles clics).
7. **Remplacer un défaut par un autre n'est pas une solution** : bannir le violet pour tomber dans le crème et terracotta, ou dans le noir avec une touche vert fluo, reste du slop.

### 19.2 Liste d'interdits (vérifiable en revue)

| Domaine | Interdit | À faire à la place |
| --- | --- | --- |
| Couleur | Dégradé violet, indigo ou bleu ; indigo-500 ou violet-600 en couleur primaire ; dégradé sur du texte (`background-clip: text`) ; fond crème avec accent terracotta ou noir avec accent néon ajoutés « pour faire moins IA » | Palette de la section 8 (rouge Noël sur neutres Apple), rôles nommés, un seul dégradé (scène S09) |
| Typographie | Inter, Roboto, Arial ou police système seule comme identité ; même police partout ; petits libellés en majuscules espacées au-dessus des titres | Couple de 8.4 ; hiérarchie par taille et graisse ; pas de surtitre décoratif |
| Mise en page | Héros centré, puis trois blocs égaux avec icône, puis témoignages, puis appel à l'action ; tout centré ; grille de cartes identiques | Accueil S01 asymétrique : un message, un visuel, une action ; listes groupées ; alignement à gauche du texte courant |
| Surfaces | Cartes partout ; carte dans une carte ; même rayon et même ombre sur tout ; verre dépoli décoratif ; halo lumineux ; bordure lumineuse | Rayons étagés et peu de cartes (8.5) ; flou limité aux deux barres (8.1) |
| Icônes et visuels | Emoji en guise d'icônes ; icône dans un cercle lumineux ; illustrations de banque d'images ; fond de blobs 3D | Icônes à trait avec libellé ; illustration dessinée pour l'app ; avatars réels des participants |
| Mouvement | Apparition « fondu vers le haut en 600 ms avec décalage » sur chaque bloc ; rebond sur chaque bouton ; parallaxe gratuite | Mouvement qui explique un changement d'état (8.6) ; scène cadeau comme moment fort unique |
| Composants | Composants shadcn/ui livrés avec leur style d'origine ; modale pour tout | Primitives habillées sur mesure ; feuille seulement pour les confirmations courtes (8.1) |
| Contenu | “John Doe”, “Acme”, “Lorem ipsum” ; statistiques inventées sans sens (“10,000 groups”) ; formules creuses (“Unlock your potential”, “Streamline your experience”) | Prénoms français variés, dates et montants plausibles ; aucune statistique tant qu'il n'y a pas de vraies données |
| Texte | Ton poli et neutre, messages d'erreur génériques (“Something went wrong”) | Voix chaleureuse et précise : dire ce qui s'est passé et quoi faire (voir 19.3) |

### 19.3 Voix et micro-copie

- Anglais, adresse directe (« you »), phrases courtes, un peu d'humour de bande d'amis, jamais de jargon marketing.
- Chaque message d'erreur dit la cause et l'action : “That username is taken. Try adding a number.” et non “Validation error”.
- Chaque état vide parle du moment précis : “Nobody's joined yet. Drop the link in your group chat.”
- Interdits dans les textes : “Welcome to the platform”, “Discover”, “Unlock”, “Seamlessly”, “Effortlessly”, points d'exclamation multiples, emoji dans les titres.
- Les textes de la section 7 sont des exemples ; l'interface définitive les réécrit dans cette voix.

### 19.4 Méthode de conception (sans maquettes)

1. Pour les écrans S01, S04, S06 et S09, décrire **cinq directions** dans `docs/design-log.md` de la plus attendue à la plus inattendue.
2. Examiner de près les deux plus probables : elles sont la zone de slop. Les rejeter ou les modifier avec une raison écrite.
3. Retenir une direction, puis noter dans `docs/design-log.md` : police, couleurs, rayons, rôle du rouge, une chose qui rend l'appli reconnaissable.
4. Raisonner en **décisions** (« cet écran sert à ouvrir le cadeau, que faut-il retirer ? ») plutôt qu'en style (« rends-le propre et moderne »).
5. Réaliser avec de vrais contenus (prénoms, photos de test, dates) et vérifier chaque écran à la checklist 19.6.

### 19.5 Garde-fous techniques

Anti-slop côté produit et code :

- **Différenciation** : la valeur de l'appli est le tirage garanti (RG11), la révélation secrète (RG13) et la scène cadeau ; ne pas ajouter de fonctions de remplissage hors du périmètre de la section 1.
- **Pas de motifs sombres** : aucune publicité, aucun abonnement caché, aucune collecte au-delà de la section 14 (RGPD).
- **Sécurité de base** (oubliée dans les appli générées sans relecture) : limitation de débit (section 14), contrôle d'accès testé sur chaque route de groupe, aucune route ne renvoie les paires, secrets hors du dépôt.
- **Interactions qui tiennent** : états de chargement, d'erreur et de réussite sur chaque action ; bouton désactivé pendant l'envoi pour éviter le double clic ; test Playwright pour chaque parcours (section 15).
- **Maintenabilité** : README, `.env.example`, verrous de dépendances, migrations (section 14).
- **Script `scripts/check-slop.sh`** (créé en phase 1, lancé en intégration continue) : échoue si `web/src` contient `background-clip: text`, `bg-gradient-to` hors du composant de la scène cadeau, `indigo-`, `violet-`, `purple-`, `amber-`, `backdrop-blur` hors des deux barres, `from "@fontsource/inter"` ou `Inter` dans les polices, `Lorem ipsum`, `John Doe`, `Acme`, un emoji dans les composants d'interface, ou un texte d'interface en dur hors de `web/src/messages/en.json`.

### 19.6 Checklist de revue par écran

À cocher dans la description de chaque pull request qui touche l'interface, et à vérifier par l'agent `reviewer` :

- [ ] Un élément domine l'écran, et on voit en trois secondes l'action principale.
- [ ] Aucun interdit de 19.2 ; `scripts/check-slop.sh` est vert.
- [ ] Pas de grille de blocs identiques ; pas de carte dans une carte.
- [ ] Toutes les icônes ont un libellé ou une action universelle.
- [ ] Textes écrits dans la voix de 19.3, sans formule creuse ni message d'erreur générique.
- [ ] Données de démonstration réalistes (prénoms, dates, montants), sans statistique inventée.
- [ ] Mouvement : chaque animation explique un changement ; `prefers-reduced-motion` respecté.
- [ ] États vides, chargement, erreur et réussite présents.
- [ ] L'écran respecte `docs/design-log.md` ; tout écart y est noté avec sa raison.
- [ ] Si l'écran ressemble à n'importe quelle autre appli, dire laquelle et ce qui change.

### 19.7 Place dans le processus du pilote

- Phase 1 : le cluster C crée `docs/design-log.md` ; un cluster ajoute `scripts/check-slop.sh` et l'étape correspondante dans `.github/workflows/ci.yml` (cluster A).
- Chaque phase d'interface : le contrat inclut la liste des écrans concernés et leur checklist 19.6.
- L'agent `reviewer` ajoute l'axe « slop » (19.2 et 19.6) à ses axes de relecture ; un écart est bloquant, comme un test rouge.
- Le point d'arrêt « validation requise » de chaque phase d'interface demande à Lucas de valider les captures d'écran jointes à la PR.