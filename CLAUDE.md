# Boutique Tech : contexte du projet

Petite boutique en ligne utilisée pour apprendre la **maintenance applicative**. Le code est hérité : on le lit, on le comprend, puis on le modifie.

## Architecture

| Brique | Dossier | Technologie | Port |
|---|---|---|---|
| Site | `front/` | HTML, JavaScript natif, CSS, servi par nginx | 8080 |
| API | `back/` | Node.js, Express, `pg` (CommonJS, pas de TypeScript) | 3000 |
| Base | `db/init.sql` | PostgreSQL 16 | 5432 |

Tout se lance avec `docker compose up --build`. Le script `db/init.sql` ne s'exécute que sur une base **vide** : pour repartir de zéro, `docker compose down -v` puis `docker compose up`.

## Commandes utiles

- Lancer les tests : `cd back && npm test` (l'application doit tourner, ce sont des tests d'intégration `node:test` qui appellent la vraie API)
- Journaux de l'API : `docker compose logs -f back`
- Console SQL : `docker compose exec db psql -U boutique`
- Compte de test : `alice@boutique.test` / `alice123`

## Tickets

Le backlog est dans `tickets/` (un fichier par ticket). Un ticket décrit un symptôme, jamais la cause : il faut la trouver.

## Règles de travail

1. **Un ticket = une branche** : `fix/ticket-N-sujet` pour un bug, `feature/ticket-N-sujet` pour le reste. Jamais de commit sur `main`.
2. **Un commit clair** : `type(#N): ce qui a changé` (types : `fix`, `feat`, `refactor`, `test`, `chore`).
3. **Un test par ticket** : écrit avant le correctif, il doit d'abord échouer.
4. **Une pull request en brouillon** par ticket, qui mentionne `Closes #N`. Un humain la relit avant de la passer en « prête ».
5. **Le `CHANGELOG.md`** est mis à jour dans la section `[Non publié]`.
6. **On ne casse pas ce qui marche** : tous les tests passent avant de rendre la main.

## Interdits

- Pas de `git push --force`, pas de fusion de pull request, pas de modification de `main`.
- Ne jamais affaiblir ou supprimer un test pour le faire passer.
- Aucun secret (mot de passe, clé) dans le code ou dans les commits.

## Workflow avec agents

Deux commandes, trois agents (dans `.claude/`) :

| Commande | Rôle |
|---|---|
| `/feature <ticket ou description>` | Pose des questions, propose un plan à valider, puis fait développer, tester et ouvre une PR en brouillon |
| `/qa <ticket>` | Écrit et lance les tests d'un ticket, sans toucher au code de l'application |

| Agent | Périmètre |
|---|---|
| `dev-node` | `back/src/` et, si le plan le dit, `db/` |
| `dev-js-html` | `front/` |
| `qa` | `back/test/` et `e2e/` uniquement |

L'humain valide le plan, relit les diffs et décide de la fusion.
