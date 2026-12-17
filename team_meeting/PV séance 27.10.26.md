# PV de la séance du 27 octobre 2026 en présentiel à 42

**Durée : 1h10**

**Présents :** Cynthia (cyglardo), Lisa (llabatut), Mélody (mlaffita) et Marjorie (mrosset).

## 1. Ordre du jour

Voici les points principaux à l'ordre du jour pour cette séance:

  - Présentation des recherches et du travail effectué.
  - Effectuer régulièrement un tour de table afin que chacun puisse s'exprimer. Ce point a été intégré à chaque étape de la séance.

## 2. Frontend

Mélody nous a présenté l'avancée du frontend :

  - Le « footer » a été ajouté en pied de toutes les pages. Il contient notamment la politique de confidentialité et les CGU, qu'elle a rédigées.
  - Les boutons de retour sont fonctionnels.
  - La barre de navigation a été ajoutée sur toutes les pages accessibles aux utilisateurs connectés. Les icônes sont également fonctionnelles.
  - L'affichage a été adapté pour s'ajuster au rétrécissement de la fenêtre.
  - Les liens entre les pages fonctionnent correctement.

Mélody nous a également présenté les grandes lignes de son code afin que nous puissions avoir une idée de son fonctionnement.

Nous avons discuté de la suppression des comptes utilisateurs afin de déterminer où intégrer cette fonctionnalité dans le projet et de vérifier qu'elle ne poserait pas de problème au niveau du backend. Il a été décidé que les utilisateurs pourraient supprimer leur compte depuis les paramètres de celui-ci.

Nous avons également abordé la possibilité d'ajouter une option de commémoration pour les animaux décédés, plutôt que de supprimer leurs pages.

Pour la suite, Mélody va se concentrer en priorité sur la page de modification du profil, puis poursuivre son travail sur le frontend.



## 3. Connexion Front-Back

Cynthia s'est occupée de la connexion entre le frontend et le backend. La connexion a pu être établie, mais un message d'erreur est retourné.

Durant la séance, Cynthia et Lisa ont examiné le problème ensemble afin de tenter de le résoudre. Celui-ci semble avoir été réglé, mais elles ont rencontré une difficulté pour accéder à Prisma Studio depuis un navigateur via la VM.
Cette partie ayant pris du temps, il a été décidé de reprendre les vérifications ultérieurement.

## 4. Authentification

Lisa a poursuivi les tests sur la partie authentification. Cette fois, les tests concernant la connexion avec les identifiants ainsi que la gestion des sessions et des cookies ont été réussis.
Le backend vérifie correctement que les données existent dans la DB et une session unique est créée pour toute la durée de la connexion.

## 5. DB et DNS

La DB a été modifiée : la table « Session » ainsi que ses relations ont été supprimées. Un merge sur le main a ensuite été effectué afin que chaque membre de l'équipe puisse récupérer la nouvelle version de la DB.
Pour la suite de ses recherches, Marjorie va se pencher sur le fonctionnement du « connection pooling » avec Prisma Client.

Comme déjà évoqué lors de la dernière séance, le sujet du DNS a de nouveau été abordé. L'idée d'acquérir un nom de domaine personnalisé chez Infomaniak devient plus concrète.
Marjorie s'est proposée pour s'occuper de l'achat du nom de domaine « lauzanimo.ch » pour une durée d'un an, au prix de 5 CHF chez Infomaniak.
Un sondage a été lancé sur Discord, dans le canal « Choix techniques/DNS », afin de s'assurer que l'ensemble de l'équipe est d'accord avec cette proposition.

## 6. Prochaines séances

La prochaine séance se tiendra le **vendredi 6 novembre 2026** — l’heure sera définie à l’aide d’un sondage sur Discord.
Voici toutes les dates proposées pour les prochaines séances : 10.11 (en principe en présentiel à 42), 13.11, 17.11, 20.11, 24.11 et 27.11.

## Résumé de la séance

  - Le frontend avance bien et plusieurs pages sont déjà réalisées
  - La connexion avec le login fonctionne correctement
  - La connexion entre front-back est presque établie
  - La DB a été mise à jour
  - Un vote pour le DNS "lauzanimo.ch" à été lancé sur Discord
  - La prochaine séance est fixée au **6 novembre 2026**.

**Ce PV a été rédigé par mrosset, le 29 octobre 2026**
