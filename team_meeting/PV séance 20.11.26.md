# PV de la séance du 20 novembre 2026 en appel Discord

**Durée :** 1h30

**Présents :** Cynthia (cyglardo), Lisa (llabatut), Mélody (mlaffita), Mathieu (mtaramar) et Marjorie (mrosset).

## 1. Ordre du jour

Voici les points principaux à l'ordre du jour pour cette séance:

  - Présenter le travail effectué.
  - Choisir les dates des prochaines séances.
  - Effectuer régulièrement un tour de table afin que chacun puisse s'exprimer. Ce point a été intégré à chaque étape de la séance.

## 2. Présentation des recherches et du travail effectué

  - **Backend**
  Mathieu a terminé l'implémentation et les tests de l'API permettant de modifier le profil des animaux. Il va ensuite intégrer ce travail à la branche dev.backend. Il poursuivra avec la suppression des profils des animaux, puis avec la gestion des images.
  
  Lisa a terminé l'implémentation de l'authentification. À la suite de la discussion de la dernière séance, il a été confirmé qu'un utilisateur ayant lié son compte à 42 peut toujours se connecter avec un mot de passe. Lisa a testé les deux méthodes de connexion, par mot de passe et via 42, et toutes deux fonctionnent correctement.
  Durant la séance, Lisa a également nettoyé certains fichiers devenus inutiles, qui empêchaient le frontend de récupérer la date de naissance, à la suite d'une demande de Cynthia.
  Elle va maintenant poursuivre son travail avec les API concernant la gestion des amis.
  
  - **Frontend**
  Cynthia a terminé l'implémentation du bouton de suppression de compte. Celui-ci fonctionne correctement et permet de supprimer les données associées à l'utilisateur.
  Elle s'est ensuite interrogée sur le fonctionnement de la confirmation du nouveau mot de passe, notamment pour déterminer à quel niveau la comparaison doit être effectuée. Après discussion, il a été précisé que cette vérification se fait uniquement au niveau du frontend, puisque la confirmation du mot de passe n'est pas stockée. Il s'agit simplement d'un contrôle temporaire permettant de vérifier que les deux champs correspondent. Cynthia va donc poursuivre son travail sur cette fonctionnalité.
  
  De son côté, Mélody a continué son travail sur l'ajout d'images, notamment sur l'aspect visuel de la fenêtre modale. Pour le moment, les images sont stockées localement pour les tests, mais la fonctionnalité est opérationnelle.
  
  Mélody et Cynthia rencontrent quelques difficultés concernant les formulaires de modification des informations du profil. L'idéal serait de pouvoir valider l'ensemble des modifications à l'aide d'un seul bouton. Cependant, si cette solution s'avère trop complexe à implémenter, elles envisagent de séparer les modifications en plusieurs formulaires distincts.
  Elles vont examiner ce problème ensemble afin de trouver la solution la plus adaptée.
  
  - **DB**
  Marjorie a légèrement modifié la table OAuthAccount afin d'empêcher qu'un utilisateur puisse associer plusieurs comptes 42 à son profil.
  
  Mathieu a également partagé sur Discord les commandes à exécuter en local pour récupérer et appliquer correctement les migrations après une modification de la DB.

## 3. Choix et discussion techniques

**Stockage des images**: pour faire suite à la dernière séance, Marjorie a effectué des recherches sur les différentes possibilités de stockage des images. Deux solutions ont été retenues comme envisageables pour le projet : le stockage directement dans la DB ou dans un volume dédié. Marjorie a présenté les avantages et les inconvénients de chaque solution. Après discussion, l'équipe a décidé de stocker les images dans un volume dédié au backend, dont l'implémentation sera réalisée par Cynthia. Ce choix nécessite également une gestion spécifique au niveau du backend, notamment lors de la suppression d'un compte. En effet, la DB conserve les chemins d'accès aux images, mais ne supprime pas directement les fichiers stockés dans le volume. Le backend devra donc prendre en charge leur suppression. La question des formats et de la taille maximale des images acceptées a également été abordée durant la séance.

**Merge**: des difficultés techniques ont été rencontrées lors de merges sur la branche dev.backend. Lisa a suggéré d'utiliser des pull requests plutôt que de pousser directement les modifications sur cette branche, afin de mieux contrôler les changements et d'éviter la perte de code. Nous avons consacré une partie de la séance à ce problème, car certaines lignes de code pourraient ne plus être correctes à la suite des merges. Les membres de l'équipe concernés examineront ces problèmes plus en détail en dehors de la séance.
D'autres difficultés de merge ont également été rencontrées au niveau du frontend. Mélody et Cynthia vont travailler ensemble afin de synchroniser leurs branches et de disposer d'une version commune à jour.

## 4. Prochaines séances

La prochaine séance se tiendra le **mardi 24 novembre 2026** — l’heure sera définie à l’aide d’un sondage sur Discord.
Les dates proposées pour les prochaines séances sont : 27.11, 01.12, 03.12 à 12h30.
Pour les séances suivantes, nous effectuerons les tests du projet à l'école en vue du rendu final. Ces séances se dérouleront donc en présentiel à 42, pour les membres de l'équipe disponibles : 08.12 à 12h30, 11.12.
Les dates prévues pour le rendu du projet sont : 17.12, 18.12.


## Résumé de la séance

  - L'authentification est terminée et les deux méthodes de connexion fonctionnent correctement.
  - Le développement du backend et du frontend se poursuit.
  - La DB a été légèrement modifiée.
  - Le stockage des images se fera dans un volume dédié.
  - Des problèmes de merge ont été identifiés et seront corrigés.
  - La prochaine séance est fixée au **24 novembre 2026**.

**Ce PV a été rédigé par mrosset, le 21 novembre 2026**
