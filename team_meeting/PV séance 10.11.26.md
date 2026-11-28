# PV de la séance du 10 novembre en présentiel à 42

**Durée :** 1h30
**Présents :** Cynthia (cyglardo), Lisa (llabatut), Melody (mlaffita), et Mathieu (mtaramar)

## 1. Ordre du jour
Voici les points principaux à l'ordre du jour pour cette séance :
- Récapitulatif de l'avancement global du projet (frontend et backend) à l'attention de Lisa, absente lors de la dernière réunion.
- Point technique sur le développement du backend (endpoints utilisateurs et gestion des animaux).
- Réflexion sur l'architecture front/back (mise en cache, stockage des médias et appels API).
- Questions fonctionnelles autour de la base de données et des interactions sociales (amis, feed, fonctionnalités).

## 2. Récapitulatif et organisation
- Un point de situation a été fait pour Lisa afin de la mettre à jour sur les dernières avancées du frontend et du backend réalisées lors de la séance précédente.
- Le **Notion** du projet a été mis à jour et regroupe désormais l'ensemble des étapes déjà réalisées.
https://app.notion.com/p/40514b507e408009b208f79663dec5a4?v=9bfd5fbcea60404f8cd163b4236808a5

## 3. Backend (Utilisateurs et Animaux)
Mathieu a présenté l'état d'avancement de l'API concernant la gestion des utilisateurs :
- **Endpoints fonctionnels :** `GET /api/users/me` est opérationnel.
- **Endpoints en cours / à tester :**
  - `PATCH` (modification du profil) : en cours de développement. Il a été décidé comme dit précédemment que l'adresse e-mail et la date de naissance ne seront pas modifiables par l'utilisateur une fois entrée.
  - `GET /api/users/:id` (consultation du profil d'un autre utilisateur) : implémenté, mais nécessite encore des tests pour vérifier qu'il est complet (?)
- **Endpoints restants :** Il manque encore le `DELETE /api/users` pour la suppression de compte.
- **Recherche d'utilisateurs :** La recherche peut s'effectuer par pseudo, nom ou prénom, avec une limite de 20 résultats maximum par page. Un filtre a été mis en place pour empêcher un utilisateur de trouver son propre profil dans les résultats.
- **Sensibilité à la casse :** Actuellement, les recherches et pseudos sont sensibles à la casse (majuscules/minuscules). Il faudra vérifier la mise en place d'une fonction de normalisation (tout convertir en minuscules) pour éviter les problèmes par exemple ? Cela permetrait de régler le problème.
- **Prochaine étape :** Mathieu va débuter le développement de la partie dédiée aux animaux (*Pets*).

## 4. Base de données et Architecture technique
Plusieurs questions techniques ont été soulevées et devront être approfondies :
- **Suppression en cascade :** Pour le `DELETE` utilisateur, il faudra s'assurer que la suppression entraîne l'effacement en cascade de toutes les données liées (likes, messages, animaux, etc.). La mise en place technique au niveau de la base de données reste à définir.
- **Gestion des amis et blocages :** Il faut vérifier avec Marjorie comment récupérer le nombre d'amis depuis la DB (uniquement les statuts *accepted* ? Faut-il ajouter un champ dédié dans la table `User` ?). La gestion des utilisateurs bloqués est également à clarifier ( si on décide de mettre ça en place, cela ne sera pas prioritaire dans tous les cas).
- **Mise en cache et appels API :** Cynthia a soulevé la question de l'optimisation des appels API (par exemple, éviter de refaire un appel lors du passage sur la page des paramètres si les données ont déjà été récupérées). L'utilisation d'un système de cache est à étudier, notamment sous l'angle de la sécurité et du choix des endpoints à conserver. A voir si c'est facile à implémenter ou si cela crée trop de problèmes en plus. 
- **Stockage des photos :** La question du stockage des images (directement en base de données ou via un service externe) a été abordée. Cynthia s'est déjà renseignée sur l'encodage en chaînes de caractères *Base64* ( à clarifier et revoir tous ensemble)

## 5. Questions fonctionnelles 
L'équipe a listé plusieurs interrogations sur le fonctionnement de l'application (en suivant le modèle *User / Pet / Post / Friends*) qui nécessiteront une prise de décision :
- **Visibilité du fil d'actualité (Feed) :** Faut-il afficher uniquement les publications de nos amis ou celles de tous les utilisateurs ? Quel est l'intérêt concret de la fonctionnalité « d'amis » dans l'application ?
- **Interactions :** Possibilité de taguer les animaux dans les publications ? ( pas prioritaire non plus, mais on le note ici)
- **Événements :** Gestion et affichage des anniversaires des animaux.

## 6. Prochaines séances
- La prochaine séance est prévue le **mardi 17 novembre ( voir le sondage discord )**.

---

### Résumé de la séance
- Mise à jour effectuée pour Lisa et actualisation du Notion avec les étapes.
- Avancée du backend sur les routes utilisateurs (`GET me`, recherche paginée à 20 utilisateurs, restriction sur l'email et la date de naissance).
- Lancement prochain du développement de la gestion des animaux par Mathieu.
- Identification de plusieurs choses à résoudre / clarifier : suppression en cascade dans la DB, gestion de la casse, mise en cache côté front et stockage des images (Base64 ?).
- Réflexions ouvertes sur le fonctionnement social de l'application (visibilité du feed, système d'amis, anniversaires et tags).

*Ce PV a été rédigé par mlaffita, le 12 novembre 2026.*