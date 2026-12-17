# PV de la séance du 24 novembre 2026 en appel Discord

**Durée :** 2h 

**Présents :** Cynthia (cyglardo), Lisa (llabatut), Melody (mlaffita), Mathieu (mtaramar) et Marjorie (mrosset).

## 1. Ordre du jour

Voici les principaux points abordés durant cette séance :

- Présenter le travail effectué par chaque membre de l'équipe.
- Faire le point sur les avancées du backend et du frontend.
- Discuter des choix techniques concernant la gestion des images.
- Effectuer le merge des dernières modifications sur la branche dev.backend.
- Vérifier le fonctionnement de l'authentification via 42.

## 2. Présentation des recherches et du travail effectué

- **Mathieu** 
Mathieu a terminé l'implémentation de l'endpoint permettant de supprimer un animal du profil d'un utilisateur. Il a effectué des tests en local et confirmé que la fonctionnalité fonctionne correctement.

Il s'est également renseigné sur le stockage des images. À la suite des discussions précédentes, Cynthia a modifié le fichier docker-compose afin de permettre la création d'un volume dédié au stockage des images. Mathieu a également apporté des modifications à l'API `/upload/`.

Concernant la sécurité, l'auto-indexation du dossier de stockage a été désactivée afin d'empêcher l'affichage automatique de son contenu.

Mathieu a aussi étudié la validation des fichiers envoyés lors des uploads. L'utilisation de la bibliothèque Sharp a été évoquée : celle-ci permet de vérifier le véritable format d'une image à partir de son contenu binaire, plutôt que de se fier uniquement à son extension. Si le format du fichier n'est pas valide, une erreur `Invalid file type` sera renvoyée. Une fois le fichier accepté, l'image sera réencodée au format WebP afin d'uniformiser le format de stockage de toutes les images.

Enfin, il a été précisé que l'exécution de la commande `make clean` entraîne également la suppression de l'ensemble de la base de données. Il faudra donc être particulièrement vigilant lors de son utilisation ( pour l'éval par exemple).

Pour l'organisation du stockage, les images seront réparties dans des sous-dossiers propres à chaque utilisateur, identifiés à l'aide de leur UUID. Cette organisation facilitera notamment la suppression des images associées à un utilisateur lors de la suppression de son compte.

- **Lisa** 
Lisa a commencé le développement du module de gestion des demandes d'amis. L'endpoint permettant d'envoyer une demande d'ami est presque terminé. Plusieurs vérifications ont été intégrées afin d'éviter les demandes invalides, notamment l'envoi d'une demande à soi-même ou l'envoi d'une demande à un utilisateur inexistant.

Pour le moment, les informations associées à une demande comprennent l'identifiant de l'utilisateur qui envoie la demande, celui de l'utilisateur qui la reçoit ainsi que le statut de la demande.

Un point de vigilance a été soulevé concernant les demandes simultanées. Si deux demandes sont envoyées exactement au même moment, cela pourrait entraîner un problème de concurrence (data race) et potentiellement créer des incohérences dans les données. L'équipe veillera donc à prendre en compte ce risque, notamment en vue de l'évaluation du projet.

- **Melody** 
Melody a travaillé sur plusieurs ajustements visuels qui avaient été perdus à la suite des précédents merges.

Les modifications concernent notamment le redimensionnement des mini  boutons, l'espacement entre les cartes des animaux et le centrage des titres dans les fenêtres modales. Elle a également amélioré la fenêtre modale de la galerie des animaux en ajoutant une prévisualisation de la photo.

Enfin, plusieurs problèmes d'affichage ont été corrigés, notamment celui des biographies trop longues qui dépassaient de leur conteneur, ainsi que celui des noms d'animaux trop longs qui sortaient des cartes correspondantes.

- **Cynthia** 
Cynthia a récupéré et intégré l'ensemble des dernières modifications. Elle a confirmé que les fonctionnalités sont désormais stables, à l'exception de l'authentification via 42 et a proposé de procéder au merge sur la branche dev.backend.

Plusieurs fonctionnalités ont notamment été ajoutées ou finalisées. Les formulaires de création et de modification des profils humains et animaux sont maintenant pleinement fonctionnels, y compris la gestion des biographies.

Concernant la gestion des merges, l'équipe a décidé d'adopter la règle suivante : les merges seront effectués automatiquement lorsqu'aucun conflit n'est détecté. En revanche, si des conflits apparaissent, ils seront examinés et discutés ensemble avant toute résolution.

Cynthia a effectué le merge en direct durant la réunion. À l'issue de cette opération, la branche dev.backend contient la version la plus récente des modifications frontend et backend.

L'équipe a ensuite vérifié le fonctionnement de l'authentification via Login 42. Celle-ci ne fonctionnait pas lors des tests effectués durant la séance. L'origine du problème n'avait alors pas encore été identifiée.

Après la réunion, les investigations ont permis d'identifier plusieurs problèmes liés aux modifications de configuration de l'environnement Docker, notamment au changement des ports, qui nécessitait une adaptation des callbacks OAuth, ainsi qu'à un double encodage des cookies côté frontend, affectant la gestion des sessions. Ces problèmes ont depuis été corrigés.

Désormais l'authentification via OAuth 42 est compatible avec l'environnement local de l'école ET le serveur distant. 
Pour l'instant il faut tester soit sur https://localhost:8443/ soit sur https://lauzanimo.ch:8443/


## 3. Points à suivre

- Finaliser l'endpoint d'envoi des demandes d'amis et vérifier la gestion des requêtes simultanées.
- Continuer les vérifications concernant la validation et le stockage des images.
- Pour le front, se focus sur la modal amis, et commencer le design des post ( creation et visualisation du feed)

## Résumé de la séance

- L'endpoint de suppression des animaux a été implémenté et testé avec succès.
- Le stockage des images dans un volume Docker dédié a été préparé, avec une organisation par utilisateur.
- La validation des formats d'images et leur conversion en WebP ont été discutées.
- Le développement du module de demandes d'amis est en cours, avec une attention particulière portée aux requêtes simultanées.
- Les formulaires des profils humains et animaux sont désormais fonctionnels, y compris les biographies.
- Plusieurs corrections visuelles ont été apportées au frontend.
- Les dernières modifications frontend et backend ont été mergées sur la branche dev.backend.

## Prochaine séance

La prochaine séance aura lieu le vendredi 27 novembre à 11h00 en visio.

**Ce PV a été rédigé par mlaffita, le 24 novembre 2026.**