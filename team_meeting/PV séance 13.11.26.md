# PV de la séance du 13 novembre 2026 en appel Discord

**Durée :** 2h45

**Présents :** Cynthia (cyglardo), Lisa (llabatut), Mélody (mlaffita), Mathieu (mtaramar) et Marjorie (mrosset).

## 1. Ordre du jour

Voici les points principaux à l'ordre du jour pour cette séance :

  - Présenter les recherches et le travail effectués.
  - Répondre aux questions laissées en suspens lors de la dernière séance.
  - Effectuer régulièrement un tour de table afin que chacun puisse s'exprimer. Ce point a été intégré à chaque étape de la séance.

## 2. Présentation des recherches et du travail effectué

### Base de données

Marjorie a présenté le travail effectué sur la DB et a répondu aux questions restées en suspens lors de la dernière séance :

  - Mise en place de `onDelete: Cascade` pour permettre la suppression en cascade des données liées à un utilisateur ou à un animal.
  - Activation de l'extension PostgreSQL `citext` pour effectuer des comparaisons de texte insensibles à la casse sur les champs `username` et `email`, afin d'éviter les doublons qui ne différeraient que par les majuscules et les minuscules.

### Backend

Lisa a présenté sa documentation réalisée sur Notion et partagée sur le serveur Discord, concernant les codes et la gestion des erreurs, ainsi que celle déjà existante sur les API/endpoints.
Elle a également effectué des recherches concernant le chiffrement des adresses e-mail. Il en ressort que cette mesure serait superflue pour notre projet, notamment au regard des besoins actuels et des mesures de sécurité déjà mises en place, comme le hachage des mots de passe.

Mathieu nous a présenté l'avancée de son travail sur le backend :

  - Ajout d'un endpoint pour modifier l'avatar, dont l'implémentation et la validation seront finalisées ultérieurement pour les users et les pets.
  - Corrections apportées aux endpoints permettant de consulter et de modifier un profil.
  - Début de l'implémentation et des tests des endpoints liés aux animaux : `GET /api/pet/:id` et `POST /api/pets`.
  - Mise en place d'un âge minimum de 13 ans pour l'inscription, qui sera modifié à 18 ans.

Durant la séance, Mathieu a créé la branche `dev.backend` afin de centraliser le travail effectué sur le backend avant de le fusionner avec la branche `main`.

Pour la suite, l'implémentation des endpoints pourrait se poursuivre avec les posts ou la gestion des amis. Ce choix sera discuté lors de la prochaine séance. La gestion des amis semble toutefois prioritaire, car plusieurs fonctionnalités en dépendent, notamment la messagerie et les posts.

### Frontend

Mélody nous a présenté les différentes avancées de son travail :

  - Ajout des métadonnées, notamment les descriptions des pages.
  - Mise en place d'une page d'erreur personnalisée.
  - Ajout d'un menu déroulant dans la barre de navigation, comprenant les options profil, paramètres et déconnexion.
  - Modification de l'icône de langue en bas de page afin qu'elle corresponde à la langue sélectionnée.
  - Mise en place du bouton d'envoi de messages dans la messagerie, dont le fonctionnement reste à finaliser.
  - Création de la page de contact.
  - Mise en place de la barre de recherche sous forme de fenêtre modale.

Nous avons ensuite discuté des différentes possibilités de recherche à intégrer dans la barre de recherche : recherche d'utilisateurs, d'animaux et éventuelle mise en place de filtres.
Nous avons aussi regardé l'affichage des différentes pages sur mobile, ce qui a permis de discuter de leur adaptation.
Pour la suite, elle prévoit d'ajouter les boutons permettant d'envoyer une demande d'ami et un message.

Nous avons également échangé sur la mise en page et l'emplacement des photos dans les différentes pages.

De son côté, Cynthia a poursuivi son travail sur la modification du profil.
Quelques problèmes persistent concernant la date de naissance. Comme prévu, sa modification est bloquée, mais le champ revient à sa valeur par défaut, ce qui nécessite encore quelques ajustements.
Elle nous a également présenté le fonctionnement de la modification des autres informations du profil, qui fonctionne correctement.
La fonctionnalité de déconnexion est désormais opérationnelle : les cookies sont supprimés et l'utilisateur est redirigé vers la page d'accueil.

## 3. Questions et discussions ouvertes pendant la séance

**Amitié :** Quelles informations doivent être visibles sur le profil d'un utilisateur selon que l'on soit ami avec lui ou non ? Faut-il faire une distinction concernant le feed, les posts et les photos ?

**Posts :** Où les posts doivent-ils apparaître ? Doivent-ils être affichés sur le profil des utilisateurs ? Comment récupérer les posts pour les afficher sur un profil ? Ces questions restent en suspens jusqu'à l'implémentation des posts.

**Liste d'amis :** Comment récupérer le nombre d'amis à afficher sur le profil d'un utilisateur ? Cette fonctionnalité sera développée ultérieurement, lors de l'implémentation de l'endpoint `GET /api/users/:id/friends`, en récupérant les relations d'amitié ayant le statut `ACCEPTED`, que l'utilisateur soit identifié comme `requesterId` ou `receiverId`.

**Connexion avec 42 :** Quelles données sont renvoyées par l'API de 42 lors de l'authentification ? Quel nom d'utilisateur est récupéré ? Si certaines informations nécessaires ne sont pas fournies par l'API, faudrait-il rediriger l'utilisateur vers une page permettant de compléter les données manquantes ou directement vers son profil, même incomplet ? Ces questions seront approfondies lors de l'implémentation de cette fonctionnalité.

## 4. Points laissés en suspens

Les points suivants ont été abordés durant la séance, mais ne sont pas considérés comme prioritaires. Nous avons décidé de les laisser en suspens pour le moment et d'y revenir ultérieurement si le temps et la charge de travail le permettent.

**Blocage :** La possibilité d'ajouter une fonctionnalité permettant de bloquer un utilisateur sera réévaluée plus tard.

**Tags :** Faut-il implémenter un système de tags sur les photos et les posts ? Si un animal est identifié sur une photo, celle-ci doit-elle automatiquement apparaître sur son profil ? Comment gérer les relations dans la DB si deux animaux sont identifiés sur une même photo et que le profil de l'un d'eux est supprimé ?

## 5. Prochaines séances

La prochaine séance se tiendra le **mardi 17 novembre 2026**. L'heure sera définie à l'aide d'un sondage sur Discord.

Voici toutes les dates proposées pour les prochaines séances : 20.11, 24.11 et 27.11.

## Résumé de la séance

## Résumé des décisions prises et des avancées

- **Base de données :** Mise en place de `onDelete: Cascade` et de l'extension PostgreSQL `citext`.
- **Backend :** Poursuite de l'implémentation des endpoints et création de la branche `dev.backend`.
- **Frontend :** Avancement des différentes pages et fonctionnalités, ainsi que la connexion avec le backend.
- **Questions ouvertes :** Plusieurs points restent à définir lors de la prochaine séance.
- **Prochaine séance :** Fixée au **17 novembre 2026**.

**Ce PV a été rédigé par mrosset, le 15 novembre 2026.**
