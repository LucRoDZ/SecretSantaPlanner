# Journal de design : Santa Planner

> Pas de maquettes Figma : ce journal est la référence visuelle (cahier v1.3, sections 8 et 19). Toute décision visuelle s'y écrit avec sa raison ; tout écart d'un écran aussi. Tenu par le pilote (directeur artistique).

## 1. Direction retenue : « l'étiquette cadeau »

Une interface aux neutres d'iOS, très calme, où le seul objet festif est **l'étiquette cadeau** : un rectangle aux coins supérieurs coupés, percé d'un œillet, attaché par un fil rouge. Elle porte ce qui est personnel et secret :

- S06 : le lien d'invitation est une petite étiquette (« Your group's tag ») qu'on copie ou partage.
- S11 : la carte du tirage est une grande étiquette retournée, avec le nom de la personne tirée écrit en Young Serif.
- S04 : le badge « Drawn » reprend la forme de l'étiquette en miniature.

Le reste (listes, réglages, formulaires) reste sobre et familier, comme Réglages d'iOS. **Ce qui rend l'appli reconnaissable : l'étiquette et son fil rouge, nulle part ailleurs.**

## 2. Décisions de base

| Sujet | Décision | Raison |
| --- | --- | --- |
| Police d'interface | `-apple-system, BlinkMacSystemFont, "SF Pro Text"`, puis Public Sans (avant tout `system-ui`, sinon Linux et Windows ne la chargent jamais) auto-hébergée (`@fontsource/public-sans`, graisses 400 et 600) | Direction Apple (8.4) ; Public Sans évite Inter/Roboto hors Apple |
| Police de voix | Young Serif (`@fontsource/young-serif`, 400), repli `"New York", Georgia, serif` | Chaleur manuscrite sans être fantaisie ; une seule occurrence par écran |
| Tailles | 34/600 grand titre, 22/600 section, 17/400 corps, 15/400 secondaire, 13/400 légende ; interlignage 1,3 | Échelle iOS ; deux graisses au plus |
| Couleurs | Palette 8.2 telle quelle, rôles nommés (section 4) ; accent par thème (8.3) | Le rouge reste une touche : boutons pleins, interrupteurs, fil de l'étiquette, badge Drawn |
| Rayons | 10 champs, 14 boutons, 22 feuilles/cartes, plein pour badges et avatars ; coins de l'étiquette coupés à 12 px | Rayons étagés (8.5) ; la coupe en biais distingue l'étiquette de toute carte |
| Profondeur | Teinte de surface, pas d'ombre ; une ombre `0 8px 24px rgb(0 0 0 / 0.10)` réservée à la feuille modale et à l'étiquette S11 | 8.5 |
| Flou | Seulement NavBar et ActionBar (`backdrop-filter: saturate(180%) blur(20px)`) | 8.1 |
| Icônes | lucide-react, trait 1,75, 22 px, toujours avec libellé sauf fermer/retour | 8.5 |
| Mouvement | Ressort `stiffness 300, damping 30` pour les pages et feuilles ; scène cadeau seule animation forte ; `prefers-reduced-motion` → fondus de 150 ms | 8.6 |
| Largeur | Contenu centré, 480 px max ; marges 16 px ; ActionBar fixe en bas avec zone sûre | 7 |

## 3. Cinq directions examinées

### S01 Accueil
1. Héros centré « Secret Santa made easy », trois blocs à icônes, appel à l'action. **Rejetée** : c'est exactement le gabarit 19.2.
2. Plein écran rouge avec flocons et gros titre blanc. **Rejetée** : rouge en grande surface (8.2), décoratif.
3. **Retenue** : aligné à gauche, grand titre en Young Serif sur deux lignes, sous lui une étiquette cadeau dessinée en trait, penchée de −6°, qui porte « To: ? » ; boutons en bas dans l'ActionBar (“Create account” plein, “Log in” secondaire).
4. Liste de groupes fictifs en aperçu. Écartée : données inventées.
5. Photo d'amis autour d'un sapin. Écartée : banque d'images.

### S04 Mes Secret Santa
1. Grille de cartes identiques. **Rejetée** (grille de blocs égaux).
2. Tableau de bord avec statistiques. **Rejetée** (statistiques sans sens).
3. **Retenue** : liste de cartes pleine largeur empilées ; le groupe dont la date d'échange est la plus proche passe en premier ; badge « Drawn » en mini-étiquette rouge.
4. Carrousel horizontal. Écartée : cache des groupes.
5. Calendrier. Écartée : la date est facultative.

### S06 Salle d'attente
1. Carte en-tête + carte participants + carte idées, tout en cartes. **Rejetée** (cartes partout).
2. Compte à rebours géant. **Rejetée** : la date est facultative et ce n'est pas l'action.
3. **Retenue** : grand titre (nom du groupe, Young Serif), ligne d'infos (budget · date), le message en citation, l'étiquette d'invitation, puis la liste groupée des participants ; “My gift ideas” en liste groupée ; action principale en bas.
4. Chat de groupe. Hors périmètre.
5. Disposition en cercle autour d'un sapin. Écartée : illisible au-delà de 8 personnes.

### S09 Cadeau fermé
1. Boîte rouge brillante 3D. **Rejetée** (rendu générique, rouge en grande surface).
2. Animation de particules dorées. **Rejetée** (glow, ambre interdit).
3. **Retenue** : boîte blanc cassé au trait, ruban et nœud rouges, l'étiquette pend au nœud ; fond en dégradé très doux vers le rouge sombre (seul dégradé autorisé) ; neige en points fins.
4. Enveloppe à ouvrir. Écartée : perd l'idée de cadeau.
5. Grattage. Écartée : peu accessible.

## 4. Jetons (contrat de la phase 1)

Variables CSS dans `web/src/styles/tokens.css`, exposées à Tailwind 4 par `@theme` sous les mêmes noms :

| Variable | Utilitaire Tailwind | Clair | Sombre |
| --- | --- | --- | --- |
| `--color-bg` | `bg-bg` | #F2F2F7 | #000000 |
| `--color-surface` | `bg-surface` | #FFFFFF | #1C1C1E |
| `--color-surface-2` | `bg-surface-2` | #E5E5EA | #2C2C2E |
| `--color-text` | `text-text` | #1C1C1E | #FFFFFF |
| `--color-text-2` | `text-text-2` | #6C6C70 | #98989F |
| `--color-separator` | `border-separator` | #D1D1D6 | #38383A |
| `--color-accent` | `bg-accent`, `text-accent` | thème | thème |
| `--color-accent-pressed` | `bg-accent-pressed` | thème | thème |
| `--color-accent-soft` | `bg-accent-soft` | thème | thème |
| `--color-on-accent` | `text-on-accent` | #FFFFFF | #000000 (voir P1.3) |
| `--color-success` | `text-success` | #34C759 | #30D158 |
| `--color-danger` | `text-danger`, `bg-danger` | #D70015 | #FF453A |

Thèmes par `data-theme` sur `<html>` ou sur le conteneur d'un groupe : `red` (défaut), `pine`, `graphite` ; valeurs d'accent de 8.3 ; `accent-pressed` = accent assombri de 15 % ; `accent-soft` : red #FDECEF/#3A1418, pine #E6F2EC/#0F2A1E, graphite #EBEBED/#2C2C2E.

Rayons : `--radius-field: 10px` (`rounded-field`), `--radius-button: 14px` (`rounded-button`), `--radius-sheet: 22px` (`rounded-sheet`). Polices : `--font-ui` (`font-ui`), `--font-voice` (`font-voice`). Tailles : `text-large-title` 34, `text-title` 22, `text-body` 17, `text-secondary` 15, `text-caption` 13.

## 5. Écarts et décisions par écran

(Une ligne par écart ou décision, au fil des phases.)

- Tous écrans, sombre : texte des boutons pleins en noir sur l'accent (#FF453A, #3DDC84, #AEAEB2), car le blanc n'atteint pas 4,5 (environ 3,6 sur #FF453A). Écart assumé avec l'usage iOS, au profit de l'AA (cahier, principe 5).
- S01 : grand titre en Young Serif à 40 px / interlignage 1,1 (au lieu de 34 px / 1,3) : c'est le seul titre de l'écran et l'accroche de l'appli ; 1,3 est la règle du texte courant, pas des titres de deux lignes.
- S01 : « To: ? » de l'illustration en Young Serif : il fait partie du dessin (écriture sur l'étiquette), pas du texte de l'interface ; la règle « une seule voix par écran » vaut pour le texte d'interface. Même exception pour le nom écrit sur l'étiquette de S11.
- S01 : actions dans l'ActionBar translucide (direction 3 retenue).
- S06 : l'étiquette d'invitation est réalisée (`GiftTag`, petite) : coins coupés à 12 px par `clip-path`, œillet, fil rouge en SVG. Elle porte le titre « Your group's tag », une phrase et les boutons « Invite » et « Copy link », mais pas l'URL en clair : l'URL n'est lisible que dans les réglages (S13), ce qui évite de la dupliquer dans un toast d'erreur de copie.
- S11 : la carte du tirage est dans `GiftTag` en grand (ombre `0 8px 24px` posée par `drop-shadow`, car `box-shadow` serait rogné par le `clip-path`). Écart : la carte ne s'affiche pas « retournée » avec un verso ; le retournement existe déjà dans l'animation d'entrée (rotation, fondu si mouvement réduit).
- S04 : le badge « Drawn » devient une mini-étiquette (pointe à gauche, œillet), le badge « Open » reste une pastille grise : seul « Drawn » est festif.
- Actions : toute action de l'interface a un chargement (bouton `loading` ou désactivé, anti double envoi), l'erreur de l'API affichée telle quelle (réseau et inconnu : `errors.network` et `errors.generic`), et un retour de réussite (toast, navigation ou changement d'état visible). Réussite sans toast, par choix : retirer un participant, idées cadeaux, tirage lancé ou annulé (la liste, le texte ou le statut change sous les yeux, et un toast ferait doublon).

## 6. Checklist 19.6 par écran

Coché (x) seulement si vérifié dans le code en 5.1 ; vide si non vérifiable hors rendu. Les points 1 (élément dominant) et 10 (ressemblance à une autre appli) sont des jugements visuels : à faire sur captures après déploiement, donc non cochés ici. Points : 1 dominant · 2 interdits 19.2 et slop · 3 pas de grille ni carte dans carte · 4 icônes libellées · 5 voix 19.3 · 6 données réalistes · 7 mouvement · 8 états · 9 journal · 10 ressemblance.

| Écran | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | Notes |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| S01 Accueil | | x | x | x | x | x | | x | x | | Clair et sombre par jetons ; rendu non vérifié. |
| S02 Inscription | | x | x | x | x | x | | x | x | | Envoi en cours : bouton `loading`, erreurs de champ de l'API. |
| S03 Connexion | | x | x | x | x | x | | x | x | | 401 : message API ; 429 : `login.tooManyTries`. |
| S04 Mes Secret Santa | | x | x | x | x | x | | x | x | | Chargement, erreur avec « Try again », vide illustré. Badge « Drawn » en mini-étiquette. |
| S05 Créer | | x | x | x | x | x | | x | x | | Erreurs de champ, envoi en cours ; erreur serveur en toast. |
| S06 / S06b Salle d'attente | | x | x | x | x | x | x | x | x | | Squelette, 404, erreur avec « Try again » (ajouté en 5.1), seul, édition des idées. |
| S07 Confirmation du tirage | | x | x | x | x | x | | x | x | | Via `ConfirmSheet` : chargement, erreur de l'API dans la feuille. |
| S08 Rejoindre | | x | x | x | x | x | | x | x | | Chargement, lien invalide, erreur réseau avec « Try again », membre, tiré, plein. |
| S09 Cadeau fermé | | x | x | x | x | x | x | x | x | | Mouvement réduit géré dans `GiftScene` ; clair/sombre non vérifié visuellement. |
| S10 Ouverture | | x | x | x | x | x | x | x | x | | `GiftOpening` respecte le mouvement réduit ; images clés non vérifiées. |
| S11 Carte du tirage | | x | x | x | x | x | x | x | x | | Grande étiquette ; avec et sans idées ; fondu si mouvement réduit. |
| S12 Groupe après tirage | | x | x | x | x | x | x | x | x | | Participant, administrateur, tous ouverts ; erreur de chargement comme S06 ; erreur d'annulation dans la feuille. |
| S13 Réglages du groupe | | x | x | x | x | x | | x | x | | Squelette, 404, erreur avec « Try again », champs verrouillés après tirage. |
| S14 Profil et compte | | x | x | x | x | x | | x | x | | Photo, mot de passe, suppression : chargement et erreur ; déconnexion : libellé « Logging you out… » (ajouté en 5.1). |
| S15 États d'erreur | | x | x | x | x | x | | x | x | | 404, lien invalide, session expirée, réseau : `ErrorScreen`. |
| S16 Modales | | x | x | x | x | x | | x | x | | Titre, conséquence, boutons ; saisie du nom pour la suppression. |

## 7. Refonte (phase 7) : blanc, net, photo

Demande de l'utilisateur (7 décembre 2026) : l'interface précédente fait « IA », le fond sombre déplaît, l'en-tête serif aussi. Référence fournie : une app de tirage au sort entre amis, épurée, à grands titres gras, cartes grises arrondies et photo de branchages. On en reprend la grammaire, pas l'écran : textes, structure et identité restent les nôtres. Remplace les sections 2, 4 et 5 là où elles divergent.

- **Fond** : blanc partout (`bg`), un seul schéma clair, plus de mode sombre.
- **Surfaces** : tuiles `surface-2` (#f4f4f6) sans bordure ni ombre, rayon `--radius-tile` 24 px ; champs sur la même teinte, rayon 16 px. Séparateurs rares.
- **Police** : Outfit (variable, auto-hébergée) pour les titres d'écran, grands nombres et nom tiré ; police du système (échelle de l'inventaire, `hig.md`) pour tout le reste (P7.9). Titres de page 36 px, graisse 700, interlettrage -0,02 em, alignés à gauche, sur deux lignes au besoin (« A budget / for the gifts? »). Grands nombres (montant, inscrits) 64 px, 700. Corps 17 px 400, secondaire 15 px `text-2`. Libellés de tuile 15 px `text-2` au-dessus de la valeur 24 px 600.
- **Action principale** : une seule par écran, pilule pleine largeur 60 px, `accent` (#e0294b), texte blanc 18 px 600, collée en bas (`ActionBar`, fond blanc, sans flou). Action secondaire : lien texte centré sous le bouton, ou bouton rond 60 px `surface-2` à côté (copier).
- **Choix** : pastilles (chips) 48 px, rayon plein ; non choisie `surface-2` texte `text`, choisie `ink` (#111214) texte blanc. Montants rapides : texte seul, le choisi en `accent`.
- **Rangées** : tuile pleine largeur, pictogramme lucide dans un carré 44 px `accent-soft` ou `success-soft`, titre 17 px 600, sous-titre 15 px `text-2`, chevron à droite.
- **Photo d'en-tête** (`components/layout/HeroPhoto`) : `public/images/hero.webp` (branchages et pommes de pin sur fond blanc, Pexels, photo 6102038 de Laura James, licence Pexels : usage libre, attribution non requise). En haut des écrans S01, création étape 1, écran « prêt » et salle d'attente ; se fond dans le blanc par un masque vertical (pas de dégradé de couleur). Puce blanche posée dessus pour le compte à rebours (« 18 days to go »).
- **Étapes** : barre de progression en segments (3) sous le chevron retour pour la création.
- **Pas d'emoji** (règle anti-slop) : pictogrammes lucide à la place des emoji de la référence.
- **Exclus de la référence** : exclusions « qui ne tire pas qui », restriction par e-mail, partage par e-mail, plan de Noël, nombre de participants attendu, choix de la photo, notifications.
- **Thèmes** de groupe : la donnée reste, le choix disparaît de l'interface ; l'accent reste rouge.
