# PV de la séance en appel Discord du 6 novembre 2026

**Durée :** 2h00

**Présents :** Cynthia (cyglardo), Mélody (mlaffita), Mathieu (mtaramar) et Marjorie (mrosset).

## 1. Ordre du jour

Voici les points principaux à l'ordre du jour pour cette séance:

  - Présentation des recherches et du travail effectué
  - Connexion front-back
  - Cybersécurité WAF
  - DNS

## 2. Présentation des recherches et du travail effectué

  - **Backend**
Mathieu nous a présenté l'avancée de son travail sur le backend. Il a testé la connexion entre le backend et Vault, qui fonctionne correctement. Il en est de même pour le WAF, même s'il reste éventuellement quelques vérifications à effectuer concernant les faux positifs.

Il nous a ensuite parlé de ses échanges avec Lisa afin de prendre connaissance du travail effectué en son absence, ainsi que du Notion de Lisa concernant l'implémentation des API/endpoints.

Il a déjà implémenté l'endpoint GET /api/users/me, qui permet de consulter son profil, et poursuit l'implémentation des autres endpoints dans l'ordre prévu.

  - **Frontend**
Cynthia nous a présenté son travail sur la page de modification du profil. Lorsqu'un utilisateur accède à cette page, les champs sont automatiquement préremplis avec ses informations actuelles.

Mélody nous a présenté l'avancée des composants ainsi que les différentes pages du frontend. Certains ajustements visuels et tests de couleurs sont encore en cours, notamment pour la « student card » et la messagerie.

Nous avons également discuté du fonctionnement de la messagerie pour le rendu final du projet, ainsi que des notifications et de la barre de recherche.

Durant la séance, nous avons abordé l'aspect visuel du changement de langue. Mélody a directement ajouté cette fonctionnalité au cours de la réunion.

  - **DNS**
Marjorie nous a présenté la page de gestion du nom de domaine « lauzanimo.ch », acheté chez Infomaniak, ainsi que l'adresse e-mail associée « info@lauzanimo.ch ».
Chaque membre de l'équipe recevra un lien de connexion unique afin de pouvoir accéder à l'adresse e-mail du domaine.

## 3. Questions ouvertes discutées pendant la séance

**Faut-il chiffrer les adresses e-mail, comme les mots de passe, pour des raisons de sécurité ?**

Cette question a été soulevée afin de déterminer les bonnes pratiques à adopter pour la protection des données des utilisateurs.

**Quelles informations du profil les utilisateurs peuvent-ils modifier ?**

Nous pensons que l'adresse e-mail et la date de naissance ne devraient pas pouvoir être modifiées. Ces champs seraient donc bloqués dans le frontend. En revanche, les autres informations du profil pourraient être modifiées par les utilisateurs.
La date de naissance reste une donnée facultative lors de l'inscription.

**Où sont réellement stockées les images ?**

Nous savions déjà que les images seraient stockées en interne, sans utiliser de service de stockage externe comme un cloud. Cependant, nous avons discuté de leur emplacement exact, probablement dans un volume persistant.

**Faut-il mettre en place un formulaire de contact ou simplement afficher l'adresse e-mail créée ?**

Nous avons discuté de la possibilité d'intégrer un formulaire de contact au site. Cependant, cette solution étant un peu plus complexe à mettre en place, nous estimons que l'affichage de l'adresse e-mail de contact pourrait être suffisant.


## 4. Prochaines séances

La prochaine séance se tiendra le **mardi 10 novembre 2026** en présentielle à 42 à 14h00.
Voici toutes les dates proposées pour les prochaines séances : 13.11, 17.11, 20.11, 24.11 et 27.11.

## Résumé de la séance

  - La connexion entre le backend et Vault fonctionne correctement, tout comme le WAF, sous réserve de quelques vérifications concernant les faux positifs.
  - L'implémentation des API/endpoints progresse, notamment avec l'endpoint permettant de consulter son profil.
  - Le frontend continue d'avancer, avec la page de modification du profil, les composants visuels et l'ajout du changement de langue.
  - Plusieurs questions concernant la sécurité des données, la modification des profils, le stockage des images et le formulaire de contact ont été abordées.
  - Le nom de domaine « lauzanimo.ch » et son adresse e-mail associée ont été présentés à l'équipe.
  - La prochaine séance est fixée au **10 novembre 2026**.

**Ce PV a été rédigé par mrosset, le 11 novembre 2026**
