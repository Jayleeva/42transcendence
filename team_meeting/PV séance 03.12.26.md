# PV de la séance en appel Discord du 3 décembre 2026

**Durée :** 1h

**Présents :** Cynthia (cyglardo), Lisa (llabatut), Mélody (mlaffita), Mathieu (mtaramar) et Marjorie (mrosset).

## 1. Ordre du jour

Voici les points principaux à l'ordre du jour pour cette séance:

  - Présenter les recherches et le travail effectués depuis la dernière séance.
  - Effectuer régulièrement un tour de table afin que chacun puisse s'exprimer. Ce point a été intégré à chaque étape de la séance.

## 2. Présentation des recherches et du travail effectué

**Backend**
Lisa nous a présenté son travail depuis la dernière séance :
  - Implémentation de la pagination pour l'historique de la messagerie, les messages sont visibles par groupes de 50. Les tests ont été effectués avec curl, il faudra également vérifier lorsque la connexion avec le frontend sera faite.
  - Documentation faite sur les API de la messagerie pour aider lors de l'implémentation de la connexion avec le frontend.
  - Création du tableau « Evaluation Tracker Transcendence » pour que nous puissions suivre l'avancée des modules présents dans le sujet en lien avec notre projet.

Lisa a également commencé ses recherches sur WebSocket. Elle nous les a présentées et nous a expliqué son plan pour le mettre en place.
Pour la suite du travail, Lisa va continuer avec les endpoints liés à la messagerie et au statut en ligne. En lien avec ces tâches, nous avons validé que le statut en ligne sera visible uniquement dans la messagerie et dans la liste d'amis.

Mathieu a commencé l'implémentation des endpoints sur les posts, notamment la création de posts sans image ou avec une image. La question s'est posée de savoir si nous options pour la possibilité de mettre plusieurs images dans un post, mais nous resterons sur une seule image. Un maximum de 2 000 caractères est possible par post.
Pour la suite, Mathieu continue avec l'implémentation concernant la consultation et la suppression des posts, ainsi que la pagination sur le feed.

**Frontend**
Mélody nous a présenté l'avancée de son travail sur le frontend. Elle a mis en place ou modifié plusieurs fonctionnalités qu'elle nous a présentées et expliquées, telles que :
  - Le compteur de likes sur les photos du profil.
  - Les posts sont apparents sur le profil.
  - L'encadré vert autour de l'avatar lors du statut en ligne.
  - La page modale des notifications comprenant les deux onglets.
  - La création de posts en page modale.

De son côté, Cynthia nous a présenté la gestion de la liste d'amis, les demandes en attente et la liste permettant de les accepter ou non. Elle nous a également présenté la possibilité de retirer un utilisateur de notre liste d'amis et la fonctionnalité permettant d'envoyer un message aux utilisateurs amis.

**Traduction**
Marjorie à présenté l'avancée de plusieurs pages traduites, pour démontrer que l'implémentation de la traduction est correcte ainsi que la traduction des métadonnées.

## 3. Discussion ouvertes pendant la séance

**Système de notification**: Nous avons discuté du « Minor point » des notifications. Nous sommes partis du principe que ce point concernait un système de notifications tel que nous le connaissons sur les réseaux sociaux. Or, il se pourrait que ce point soit plutôt axé sur le système de « notifications toast ». La question s'est posée de savoir si nous le mettions en place, car il est déjà en partie implémenté.

## . Prochaines séances

La prochaine séance se tiendra le **mardi 8 décembre 2026**  à 42, pour les membres de l'équipe disponibles. Nous feront un appel Discord à 14h.

Pour la séance suivante, nous effectuerons les tests du projet à l'école en vue du rendu final. Cette séance se déroulera donc en présentiel à 42, pour les membres de l'équipe disponibles : 11.12. Les dates prévues pour le rendu du projet sont : 17.12, 18.12.

## Résumé de la séance

  - Un tableau « Evaluation Tracker Transcendence » a été créé
  - L'implémentation des endpoints des posts a commencé.
  - Le développement visuel du frontend se poursuit
  - La prochaine séance est fixée au **8 décembre 2026**.

**Ce PV a été rédigé par mrosset, le 7 décembre 2026**
