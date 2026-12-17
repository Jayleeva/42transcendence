# PV de la séance en présentiel à 42 et en appel Discord du 8 décembre 2026

**Durée :** 1h15

**Présents à 42 :** Cynthia (cyglardo) et Marjorie (mrosset).
**Présents en call :** Lisa (llabatut), Mathieu (mtaramar) et Mélody (mlaffita).

## 1. Ordre du jour

Voici les points principaux à l'ordre du jour pour cette séance:

  - Présenter les recherches et le travail effectués depuis la dernière séance.
  - Effectuer régulièrement un tour de table afin que chacun puisse s'exprimer. Ce point a été intégré à chaque étape de la séance.

## 2. Présentation des recherches et du travail effectué

  - **Backend** 
Mathieu a terminé l'implémentation des endpoints concernant les posts avec toutes les fonctionnalités associées, notamment le nombre de likes ou l'ajout de commentaires. La limite du nombre de posts est de 20 par page.
Pour la suite, Mathieu revient sur le WAF pour effectuer divers tests, vérifier les logs et compléter si nécessaire l'implémentation.

Lisa a terminé l'implémentation de WebSocket pour la messagerie. Elle nous a expliqué son implémentation ainsi que le fonctionnement des rooms. Elle a également mis en place le statut en ligne visible pour les amis. Lisa a réalisé de la documentation sur WebSocket.
  
  - **Frontend**
Mélody nous a présenté l'avancée de son travail sur le frontend, notamment sur l'harmonisation du visuel sur toutes les pages. Elle s'est également occupée de faire la page de présentation de l'équipe. Pour cela, chacun lui envoie une phrase de description de sa partie effectuée pour ce projet. Elle va également mettre en place la gestion de la liste d'amis et le visuel du statut en ligne dans la liste d'amis.

De son côté, Cynthia a fait la connexion pour la fonctionnalité de la messagerie lorsque deux utilisateurs sont amis. Pour le moment, il faut rafraîchir la page pour récupérer les messages, mais cela ne sera plus nécessaire avec WebSocket par la suite.
Cynthia continue son travail avec la gestion du statut en ligne et la mise en place du scroll de l'historique des messages, qui commence au dernier message envoyé et non au premier message de la conversation, ainsi que la notification d'un message non lu à l'aide de WebSocket.
  
  - **Traduction**
Marjorie a poursuivi son travail sur la traduction. La majorité du texte a été extrait des fichiers du frontend pour être mis dans les fichiers de traduction. Un système de calendrier en React a été implémenté pour permettre la traduction.
Pour la suite, elle continue en récupérant les derniers fichiers du frontend et en effectuant la traduction en anglais et en allemand.

## 3. Discussion ouvertes pendant la séance

**Notifications** : Nous sommes revenus sur le sujet des notifications, qui sont pour le moment codées en dur, mais pourront être ajoutées partiellement grâce à WebSocket. Nous n'allons pas mettre en place un système complet de notifications comme nous l'avions prévu au départ, par manque de temps.

**Rôles d'équipe** : Nous avons pris un moment pour rediscuter des rôles de certains membres de l'équipe afin de savoir s'ils étaient toujours à jour et justifiables.

**Résumé des tâches restantes** : Vers la fin de la séance, nous avons pris un moment pour résumer les tâches qu'il restait à chaque membre de l'équipe. Ce résumé sera fait plus clairement lors de notre prochaine séance.

## 4. Prochaines séances

La prochaine séance se tiendra le **vendredi 11 décembre 2026**. Cette séance se fera sur place à 42 et sera consacrée à effectuer les tests du projet à l'école ainsi qu'à identifier les dernières tâches à corriger avant le rendu.

Les dates prévues pour le rendu du projet sont : 16.12, 17.12.
Nous gardons une date de réserve le : 18.12.

## Résumé de la séance

  - Endpoints sur les posts sont terminé.
  - WebSocket est implémenté.
  - Le connexion entre le front et le back continue
  - Le développement du frontend et la traduction se poursuivent.
  - La prochaine séance est fixée au **11 décembre 2026**.

**Ce PV a été rédigé par mrosset, le 9 décembre 2026**
