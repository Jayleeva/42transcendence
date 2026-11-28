# PV de la séance en appel Discord du 17 novembre 2026

**Durée :** 1h20

**Présents :** Cynthia (cyglardo), Mélody (mlaffita), Mathieu (mtaramar) et Marjorie (mrosset).

## 1. Ordre du jour

Voici les points principaux à l'ordre du jour pour cette séance:

  - Présenter les recherches et le travail effectués depuis la dernière séance.
  - Effectuer régulièrement un tour de table afin que chacun puisse s'exprimer. Ce point a été intégré à chaque étape de la séance.

## 2. Présentation des recherches et du travail effectué

  - **Docker**
  Cynthia a effectué quelques modifications au niveau des fichiers de configuration et du docker-compose afin de permettre le lancement du projet sur les sessions des ordinateurs de 42, ce qui est indispensable pour l'évaluation finale.
  Toutes ces informations ont été partagées sur le serveur Discord, dans le forum « stack »..

  - **Backend**
  Mathieu a implémenté la suppression des comptes utilisateurs. Les tests effectués sont concluants : toutes les données associées sont supprimées et la création d'un nouveau compte avec les mêmes informations est possible. Il a également mis à jour la liste des codes d'erreur.
  Pour la suite, nous avons discuté de l'ordre d'implémentation des endpoints. Mathieu va poursuivre avec la modification et la suppression des profils des animaux, puis continuer avec la gestion des amis et des messages, deux fonctionnalités directement liées.
  
  Lisa a terminé l'implémentation du changement de mot de passe pour les comptes utilisant une adresse e-mail comme moyen de connexion. Pour les comptes liés à 42, il n'est pas possible de modifier le mot de passe.
  La question s'est ensuite posée de savoir comment gérer le changement de mot de passe lorsqu'un compte est associé aux deux méthodes de connexion. Nous avons envisagé de n'autoriser qu'une seule méthode de connexion par compte afin de simplifier l'implémentation.
  Lisa nous a ensuite expliqué le processus permettant d'intégrer l'API de 42 et d'utiliser ce moyen de connexion dans notre projet. Cette fonctionnalité est presque entièrement opérationnelle. Il reste notamment à ajouter les secrets nécessaires dans Vault.

  - **Frontend**
  Mélody nous a présenté l'avancée de son travail sur le frontend. Elle a intégré les illustrations réalisées par Cynthia pour la page de contact et la page d'erreur « Not Found ». Elle a également travaillé sur la mise en page des profils des animaux.
  Mélody a ajouté plusieurs détails visuels, notamment les cartes permettant d'ajouter des photos ou des animaux, avec un affichage grisé pour ces éléments.
  
  De son côté, Cynthia s'est occupée de la biographie des utilisateurs, qui est désormais active et fonctionnelle.
  Elle nous a également montré le bon fonctionnement de la barre de recherche. La recherche d'utilisateurs est opérationnelle : dès qu'une lettre est saisie, une liste déroulante affiche les correspondances.
  Cynthia nous a aussi présenté le comportement de la page d'erreur lorsqu'une page est introuvable. Si l'utilisateur est connecté, le bouton de retour le redirige vers le feed. Dans le cas contraire, il est redirigé vers la page de connexion.
  Pour la suite, Cynthia va poursuivre la connexion entre le frontend et le backend, notamment pour les fonctionnalités de suppression de compte et de changement de mot de passe.
  
  Un merge avec la branche de Mélody sera également effectué afin de regrouper les dernières modifications du frontend.

  - **DB**
  Marjorie a répondu à certaines questions laissées en suspens lors de la dernière séance, notamment concernant l'extension PostgreSQL citext et la suppression en cascade.
  Une table de la DB a également été modifiée afin de rendre sa fonction plus cohérente. La table PetLike a été renommée PetPhotoLike et sert désormais à gérer les likes sur les photos des animaux.. 


## 3. Questions ouvertes discutées pendant la séance

**Date de naissance** : Nous sommes revenus sur la question de l'affichage de la date de naissance sur les profils des utilisateurs. Il a été décidé de demander cette information lors de l'inscription afin de vérifier l'âge de l'utilisateur, mais de ne pas l'afficher sur son profil par la suite.

**Stockage des images** : La question du stockage des images a de nouveau été abordée. Quelle serait la meilleure solution pour notre projet : convertir les images afin de les stocker directement dans la DB, les enregistrer dans un volume persistant ou les stocker directement sur le serveur ?
Marjorie va effectuer des recherches afin de déterminer la solution la plus adaptée à notre projet.

## 4. Prochaines séances

La prochaine séance se tiendra le **vendredi 20 novembre 2026**. L'heure sera définie sur Discord.
Voici toutes les dates proposées pour les prochaines séances : 24.11 et 27.11.

## Résumé de la séance

  - Le projet est désormais fonctionnel sur les ordinateurs de 42.
  - Les endpoints de suppression de compte et le changement de mot de passé sont terminé.
  - La connexion entre le front et le back progresse.
  - Le développement visuel du frontend se poursuit.
  - La DB à été légèrement modifiée.
  - La prochaine séance est fixée au **20 novembre 2026**.

**Ce PV a été rédigé par mrosset, le 19 novembre 2026**
