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
