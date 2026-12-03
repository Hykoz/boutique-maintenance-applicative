---
description: "Traiter un ticket de bout en bout avec les agents (questions, plan à valider, développement, tests, PR en brouillon)"
argument-hint: "<numéro de ticket ou description de la fonctionnalité>"
---

Tu orchestres le traitement d'un ticket pour la boutique. L'argument reçu est : $ARGUMENTS

Tu ne développes pas toi-même : tu délègues aux agents `dev-node`, `dev-js-html` et `qa`. Suis ces étapes **dans l'ordre**, sans en sauter.

## 1. Comprendre

- Si l'argument est un numéro, lis le fichier `tickets/` correspondant (par exemple `tickets/09-*.md` pour 9). Sinon, considère l'argument comme la description de la fonctionnalité.
- Lis `CLAUDE.md` et le code concerné (routes, `front/app.js`).
- Vérifie que `git status` est propre et que tu pars de `main`. Sinon, arrête-toi et dis-le.
- Détermine le type : **correction** (bug) ou **évolution** (nouvelle fonction, refactoring, mise à jour).

## 2. Poser des questions

- Pose tes questions **une par une** (cinq au maximum) sur ce qui manque pour bien faire : règle métier, cas limites, impact sur le front ou le back.
- Si tout est déjà clair, dis-le et passe à l'étape suivante.
- N'écris aucun code à cette étape.

## 3. Proposer un plan, puis t'arrêter

Écris un plan court avec ces rubriques :

1. **Résumé** : ce qu'on va changer, en deux phrases.
2. **Comportement attendu** : ce que l'utilisateur doit constater (c'est la référence de l'agent `qa`).
3. **Back** : fichiers et changements prévus (ou « aucun »).
4. **Front** : fichiers et changements prévus (ou « aucun »).
5. **Contrat d'API** si le front et le back sont concernés : adresse, paramètres, forme de la réponse.
6. **Tests** : ce qui sera vérifié.
7. **Risques** : ce qui pourrait casser ailleurs.

**Arrête-toi ici et attends une validation explicite** (« oui », « ok », « validé »). Si on te demande des changements, corrige le plan et demande de nouveau. Ne continue jamais sans validation.

## 4. Créer la branche

`git switch -c fix/ticket-N-sujet` pour une correction, `feature/ticket-N-sujet` sinon. Jamais de travail sur `main`.

## 5. Développer et tester

1. **Si c'est une correction** : appelle d'abord l'agent `qa` avec le ticket et le comportement attendu, pour qu'il écrive le test qui reproduit le bug. Vérifie que ce test **échoue**. Montre-le.
2. Appelle `dev-node` si le plan touche le back, en lui donnant le plan validé et le contrat d'API. Affiche ensuite `git diff --stat`.
3. Appelle `dev-js-html` si le plan touche le front, avec le même contrat. Affiche `git diff --stat`.
4. Appelle l'agent `qa` pour vérifier le ticket : il lance tous les tests et rend son tableau. Donne-lui le ticket et le comportement attendu, pas ton raisonnement sur le code.
5. S'il y a des échecs, renvoie le rapport à l'agent de développement concerné, puis relance `qa`. **Deux allers-retours au maximum** : au-delà, arrête-toi, résume le blocage et demande de l'aide.

## 6. Journal et commits

- Ajoute une ligne dans `CHANGELOG.md`, section `[Non publié]`.
- Fais des commits clairs au format `type(#N): description`.

## 7. Pull request en brouillon

- Pousse la branche, puis crée la PR avec `gh pr create --draft`. Titre : `type(#N): description`. Description : résumé, plan validé, tests ajoutés, `Closes #N`, et une liste « À vérifier par le relecteur ».
- Si `gh` n'est pas disponible ou pas connecté, ne bloque pas : affiche le texte de la PR à copier et donne la commande à lancer.
- Ne fusionne **jamais** la PR et ne la passe pas en « prête ».

## 8. Conclure

Termine par dix lignes au maximum : ce qui a été fait, le lien de la PR, les tests lancés, et **ce que l'humain doit relire en priorité**.
