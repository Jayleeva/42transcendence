# PV de la séance en appel Discord du 27 novembre 2026

**Durée :** 1h20

**Présents :** Cynthia (cyglardo), Lisa (llabatut) Mélody (mlaffita), Mathieu (mtaramar) et Marjorie (mrosset).

## 1. Ordre du jour

Voici les points principaux à l'ordre du jour pour cette séance:

  - Présenter les recherches et le travail effectués depuis la dernière séance.
  - Effectuer régulièrement un tour de table afin que chacun puisse s'exprimer. Ce point a été intégré à chaque étape de la séance.

## 2. Présentation des recherches et du travail effectué

  - **Backend** 
  Lisa a terminé l'implémentation des six endpoints nécessaires à la gestion des relations d'amitié, notamment l'envoi d'une demande d'ami, la récupération de la liste des amis d'un utilisateur ou encore la suppression d'une relation d'amitié. Elle a également mis en place les mesures de sécurité nécessaires à la protection de ces endpoints, notamment avec le SessionGuard. Des vérifications permettent également d'empêcher l'envoi d'une demande d'ami à soi-même ou l'envoi de demandes en doublon.
  La liste complète des six endpoints et des codes d'erreur associés est disponible dans la documentation Notion de Lisa, partagée sur Discord.
  Lisa va poursuivre son travail avec les endpoints relatifs à la messagerie démandé par Cynthia.
  
  Mathieu a implémenté l'ajout d'avatars pour les photos de profil des utilisateurs et des animaux. Il nous a expliqué le fonctionnement de Sharp, qui permet de réencoder les images afin d'uniformiser leur format et de supprimer les métadonnées. Cela facilite également la sécurisation et le stockage des images.
  Il nous a également présenté la méthode de stockage dans le volume dédié. Des dossiers sont automatiquement créés pour les utilisateurs et les animaux, avec leur nom et leur UUID.
  La taille maximale acceptée pour les images est de 10 Mo. NGINX autorise jusqu'à 12 Mo, ce qui laisse une marge pour le traitement des requêtes. Concernant la biographie, le nombre maximal de caractères est fixé à 300.
  À l'aide de commandes curl, Mathieu a testé la suppression en cascade, qui fonctionne correctement, y compris pour la suppression des images. Cependant, ces tests devront être renouvelés lorsque la connexion avec le frontend sera effectuée et que de véritables images seront stockées.
  Il a également soulevé une question concernant les photos de profil : lorsqu'un utilisateur ajoute une première photo, doit-il pouvoir la supprimer pour ne plus avoir d'avatar ou uniquement la remplacer ? L'idée serait de permettre la suppression de la photo de profil.
  Pour la suite, Mathieu va poursuivre son travail avec l'implémentation de l'ajout d'images dans les posts et sur les profils des animaux.

  Mathieu a également attiré l'attention de l'équipe sur un point à ne pas oublier : **la vérification des logs du WAF**, notamment ceux liés à la connexion entre le frontend et le backend.

  - **Frontend**
  Mélody nous a présenté l'avancée de son travail sur le frontend. Elle nous a montré la fenêtre modale affichant la liste des amis, avec un bouton permettant de supprimer une relation d'amitié. Après discussion, il a été décidé d'ajouter une confirmation avant la suppression.
  Mélody a également commencé à réaliser sur Figma les différents visuels des posts : publications contenant uniquement du texte, publications avec une image verticale ou horizontale, ainsi que l'affichage des commentaires.
  Pour la suite, elle va poursuivre ses recherches sur l'implémentation des posts, notamment concernant la taille et les formats des images, les commentaires et le bouton de création d'une publication. Nous avons consacré une partie de la séance à discuter de l'aspect visuel et du fonctionnement de ce bouton. L'idée serait de le conserver dans la barre de navigation et d'ouvrir une fenêtre modale permettant de créer une publication, avec un retour vers le feed. Mélody va se renseigner sur cette méthode. Si elle complique trop l'implémentation, une page dédiée à la création des posts sera mise en place.
  
  De son côté, Cynthia a commencé ses recherches sur la messagerie. Elle a notamment besoin, en priorité, de deux endpoints permettant de récupérer l'historique des messages.
  Selon ses recherches, elle prévoit d'utiliser le protocole WebSocket. Après discussion, cette implémentation pourrait également nous permettre de valider le module majeur du projet lié à l'utilisation de WebSocket. Ce protocole pourrait aussi être utilisé pour les notifications.
  En attendant l'implémentation des endpoints liés à la messagerie, Cynthia va poursuivre la connexion entre le frontend et le backend.

  - **DB**
  Marjorie a effectué 2 modifications dans la DB. La 1ère concerne la table Friendship. Une nouvelle contrainte d'unicité a été ajoutée dans une migration afin d'empêcher la création de relations d'amitié en doublon, y compris lorsque deux utilisateurs s'envoient une demande simultanément. La 2ème modification concerne les statuts des relations d'amitié. Le statut REFUSED a été retiré afin de correspondre à l'implémentation des endpoints réalisée par Lisa. Lorsqu'une demande d'ami est refusée, les données associées à cette relation sont supprimées.


## 3. Discussion ouvertes pendant la séance

**Visuel des notifications** : Nous sommes revenus sur la question de l'affichage des notifications afin de discuter du visuel final. Mélody nous a demandé comment nous envisagions cet affichage : une fenêtre modale, une page dédiée ou une autre disposition ?
Lisa a proposé une solution visuelle en fonction de la manière dont les endpoints seront implémentés. L'idée serait d'avoir une fenêtre modale comprenant deux onglets : un pour les notifications et un autre pour les demandes d'amis en attente. Mélody a réalisé une proposition visuelle sur Figma durant la séance.

**Traduction** : Marjorie s'est renseignée sur les méthodes d'internationalisation (i18n), une fonctionnalité demandée dans le sujet du projet. Elle a présenté le début de ses recherches aux membres de l'équipe, notamment sur la manière d'implémenter la traduction avec la bibliothèque next-intl. Elle va poursuivre ses recherches et commencer l'implémentation de la traduction dans le projet.

## 4. Prochaines séances

La prochaine séance se tiendra le **mardi 1er décembre 2026**. L'heure sera définie sur Discord.

Les dates proposées pour les prochaines séances sont : 03.12 à 12h30. Pour les séances suivantes, nous effectuerons les tests du projet à l'école en vue du rendu final. Ces séances se dérouleront donc en présentiel à 42, pour les membres de l'équipe disponibles : 08.12 à 12h30, 11.12. Les dates prévues pour le rendu du projet sont : 17.12, 18.12.

## Résumé de la séance

  - Les endpoints relatifs à la gestion des relations d'amitié sont terminé
  - L'ajout d'avatars et le stockage des images dans un volume dédié sont fonctionnels.
  - La messagerie sera implémentée avec `WebSocket`
  - Le développement visuel du frontend se poursuit.
  - La DB à été légèrement modifiée.
  - La traduction se fera avec `next-intl`
  - La prochaine séance est fixée au **1er décembre 2026**.

**Ce PV a été rédigé par mrosset, le 28 novembre 2026**
