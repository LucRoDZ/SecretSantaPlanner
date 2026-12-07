# Phase 6 : Déploiement

Branche `phase-6-deploiement`. Cible : https://santa.lucaszivan.app sur le VPS, selon `/opt/README.md` du serveur.

## Avancement

| Tâche | Qui | Statut | Commits |
| --- | --- | --- | --- |
| 6.1 Pile de production | pilote | fait | 47b7eaa |
| 6.2 deploy.sh et sauvegardes | pilote | fait | d9d6f36 |
| 6.3 Test de fumée | pilote | fait | 951fed5 |
| 6.4 Installation sur le VPS | pilote | fait | 512d826 (serveur) |
| 6.5 Validation en production | pilote | fait | smoke 15/15, draw.spec 1/1, restauration 0004 |

## Contrat

- Code : `/opt/apps/santa-planner` (clone, compte `ubuntu`). Stack Dockge : `/opt/forge/stacks/santa-planner/compose.yaml` qui inclut `deploy/compose.yml` avec `.env` (600) du même dossier.
- Projet compose `santa-planner` ; services `db` (réseau interne, alias `santa-planner-db`), `api` et `web` (réseau `proxy`, alias `santa-planner-api`, `santa-planner-web`) ; aucun port publié.
- Traefik : `Host(santa.lucaszivan.app)` vers web (`secure-headers@file`, `compress@file`) ; `&& PathPrefix(/api)` vers api (`secure-headers@file`).
- Sauvegarde : `scripts/backup.sh` ; cron root 02:50 UTC par `/opt/scripts/backup-santa-planner.sh` (copie de `deploy/backup-santa-planner.sh`) vers `/opt/backups/santa-planner`, 7 conservées.

## Décisions

- P6.1 : 6.1 à 6.3 faites par le pilote : fichiers d'infrastructure liés à la connaissance du serveur, trop petits pour paralléliser.
- P6.2 : l'API fait confiance à `X-Forwarded-For` venant du sous-réseau `proxy` (adresse de Traefik non fixe) ; Traefik écarte celui du client, le test de fumée le vérifie en production.
- P6.3 : api et web en système de fichiers en lecture seule, `cap_drop: ALL`, `no-new-privileges` ; la base garde ses capacités (entrypoint postgres).
- P6.4 : les sauvegardes de `deploy.sh` vont dans `<dépôt>/backups/` (compte ubuntu) ; celles du cron dans `/opt/backups/santa-planner` (root).
- P6.5 : le serveur suit la branche `phase-6-deploiement` jusqu'à la fusion, puis `master` (`git checkout master && deploy/deploy.sh`).
- P6.6 : comptes de test de la validation supprimés en SQL (production vide à l'ouverture : tout ce qui datait d'avant le 7 décembre 13:20 UTC exclu).
- P6.7 : stack et carte Homepage ajoutées dans `/opt/forge` sans commit dans le dépôt `forge` (dépôt d'un autre projet) ; à committer par l'utilisateur s'il le souhaite.
- P6.8 : revue de clôture : 3 problèmes de `deploy.sh` corrigés (échec du build ignoré dans `release`, ref de branche résolue sur la branche locale périmée, échec du smoke sans retour arrière).
