---
description: "Écrire et lancer les tests d'un ticket, puis rapporter les défauts sans modifier le code"
argument-hint: "<numéro de ticket>"
---

Tu pilotes la vérification d'un ticket. L'argument reçu est : $ARGUMENTS

1. Lis le ticket correspondant dans `tickets/` (par exemple `tickets/09-*.md` pour 9). S'il n'existe pas, demande de quel ticket il s'agit.
2. Vérifie que l'application tourne : `curl http://localhost:3000/api/health`. Sinon, arrête-toi et demande de lancer `docker compose up`.
3. Appelle l'agent `qa` en lui donnant **le texte du ticket**, sans lui expliquer comment le code est écrit. Il doit :
   - lister les scénarios (cas normal, cas limites, cas d'erreur) ;
   - écrire un test par scénario dans `back/test/` ;
   - lancer `cd back && npm test`.
4. Affiche son rapport tel quel : le tableau des scénarios, puis la fiche d'anomalie de chaque échec.
5. N'essaie pas de corriger l'application. Termine par une conclusion de trois lignes : le ticket est-il conforme, quels tests ont été ajoutés, et quoi faire pour chaque défaut (par exemple relancer `/feature`).
