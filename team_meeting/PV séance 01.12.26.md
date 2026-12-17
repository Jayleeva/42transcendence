# PV de la séance en appel Discord du 1er décembre 2026

**Durée**: 2h

**Présents :** Cynthia (cyglardo), Lisa (llabatut), Mélody (mlaffita), Mathieu (mtaramar) et Marjorie (mrosset).

## 1. Ordre du jour

Voici les points principaux à l'ordre du jour pour cette séance:

  - Présenter les recherches et le travail effectués depuis la dernière séance.
  - Effectuer régulièrement un tour de table afin que chacun puisse s'exprimer. Ce point a été intégré à chaque étape de la séance.

## 2. Présentation des recherches et du travail effectué

**Frontend**
Mélody nous a présenté l'avancée de son travail sur le frontend, notamment plusieurs nouvelles fonctionnalités :
  - L'ajout d'une confirmation avant toute suppression, notamment pour les relations d'amitié, les photos et les avatars des utilisateurs et des animaux.
  - Le bouton d'ajout d'ami, qui passe au statut « En attente » lorsqu'une demande est envoyée.
  - Les boutons permettant d'aimer les photos et de retirer son « like » en cliquant à nouveau dessus.
Mélody nous a ensuite présenté son travail sur l'affichage des posts, avec différentes possibilités : les publications contenant uniquement du texte, celles comprenant du texte et une photo, ainsi que les boutons de « like » et leur compteur. Elle a également mis en place une section de commentaires qui se déploie lorsque l'utilisateur clique sur le bouton correspondant.
Pour la suite, Mélody va se concentrer en priorité sur la création des posts et déterminer s'il est préférable d'utiliser une fenêtre modale ou une page dédiée.

De son côté, Cynthia s'est penchée sur la gestion de plusieurs fonctionnalités liées aux relations d'amitié : l'envoi et l'annulation des demandes d'ami, l'acceptation ou le refus d'une demande, ainsi que l'affichage des demandes en attente. Elle a également travaillé sur la restriction de la messagerie, afin d'empêcher deux utilisateurs qui ne sont pas amis de s'envoyer des messages. Cynthia nous a présenté le fonctionnement et l'aspect visuel de ces différentes fonctionnalités.
  
**Backend**
Mathieu a terminé l'implémentation des endpoints permettant l'ajout et la suppression des avatars des utilisateurs et des animaux. Il nous a rappelé le fonctionnement du traitement des images avec Sharp, ainsi que leur méthode de stockage dans le volume dédié. Un maximum de 28 photos peut être ajouté au profil d'un animal. Il a également mis à jour le tableau de suivi sur Notion. Mathieu a demandé à l'équipe si nous souhaitions permettre la récupération de la liste des utilisateurs ayant aimé une photo ou un post. Il a été décidé de ne pas intégrer cette fonctionnalité au projet.
Pour la suite, Mathieu va poursuivre l'implémentation des endpoints liés aux posts.

Lisa a terminé l'implémentation des cinq endpoints relatifs à la messagerie. Ceux-ci sont documentés et à jour dans le tableau Notion. WebSocket a été choisi pour permettre l'échange de messages en temps réel. L'utilisation conjointe des endpoints et de WebSocket permettra ainsi de gérer la persistance des messages dans la DB et leur transmission instantanée.
Concernant l'historique des conversations, une pagination sera mise en place afin de récupérer les messages par groupes de 50. Chaque message est limité à 2 000 caractères. Comme convenu lors des précédentes séances, les conversations sont uniquement possibles entre deux utilisateurs ayant une relation d'amitié. Si cette relation est supprimée après le début d'une conversation, les anciens messages restent visibles, mais il n'est plus possible d'en envoyer de nouveaux. Lorsqu'un message est envoyé à un utilisateur hors ligne, celui-ci est conservé et sera disponible dans l'historique lorsque l'utilisateur consultera sa conversation.
Lisa a également présenté les mesures de sécurité mises en place, notamment celles permettant d'éviter la création de conversations en doublon lors de demandes simultanées. Les tests effectués ont tous été validés
  
**Traduction**
Marjorie a implémenté next-intl, la bibliothèque permettant de gérer l'internationalisation (i18n) dans notre projet. Elle a expliqué à l'équipe le fonctionnement de cette méthode, notamment l'organisation des différents fichiers, l'architecture choisie et le package nécessaire à son implémentation. Elle a ensuite présenté les fichiers de traduction ainsi que les tableaux Notion permettant de suivre l'avancement du travail. Pour terminer, Marjorie a montré les premiers éléments déjà traduits, notamment le footer et la page de politique de confidentialité. Elle a également effectué des tests afin de vérifier le bon fonctionnement du changement de langue.

## 3. Discussion ouvertes pendant la séance

**Modification des posts et des commentaires** : Nous nous sommes interrogés sur la possibilité de modifier les posts et les commentaires après leur publication. Pour des raisons de simplicité, il a été décidé de ne pas intégrer cette fonctionnalité. En revanche, les utilisateurs pourront supprimer leurs publications et leurs commentaires.

**Visibilité** : Nous avons rediscuté de la visibilité du feed et des profils des utilisateurs. Il a été décidé que le feed afficherait uniquement les publications des amis. En revanche, le profil d'un utilisateur, ses posts, ses animaux et les photos de ces derniers resteront visibles par tous les utilisateurs, indépendamment de leur statut d'amitié.

**Mise à jour des versions** : Cynthia a demandé l'accord de l'équipe pour mettre à jour certains packages si cela s'avère nécessaire. Tous les membres ont donné leur accord. Concernant la version de NGINX, Lisa nous a signalé que NGINX apparaissait avec le statut « unhealthy » dans la liste de dockers. Des vérifications seront effectuées afin d'en déterminer la cause.

**Statut en ligne** : Lisa a rappelé que l'affichage du statut en ligne des utilisateurs est nécessaire pour valider le module majeur « User Management » que nous avons choisi d'implémenter. Nous avons discuté de son emplacement et de son aspect visuel. Il a été décidé que le statut en ligne serait visible dans la messagerie, avec un contour vert autour de l'avatar, ainsi que dans la liste des amis d'un utilisateur. Lisa va effectuer des recherches pour déterminer comment récupérer ce statut à l'aide de WebSocket.

**Nouveaux messages** : Nous avons discuté de la manière de signaler la réception d'un nouveau message, en complément du déplacement de la conversation en haut de la liste. L'idée d'ajouter une pastille de couleur a notamment été évoquée. Mélody va étudier les différentes possibilités et proposer un visuel à l'équipe.

**Avatar par défaut** : Nous nous sommes interrogés sur l'affichage à utiliser lorsqu'un utilisateur n'a pas ajouté de photo de profil. Il a été décidé d'afficher la première lettre de son pseudonyme à la place de l'avatar.

**Commémoration** : Nous sommes revenus sur l'idée, évoquée il y a quelques semaines, d'ajouter une fonctionnalité particulière pour les animaux décédés. En raison de la charge de travail et des priorités actuelles, nous avons décidé de laisser cette idée de côté pour le moment.

**Icône des likes** : Lisa a proposé de remplacer l'icône actuelle des « likes » par une icône représentant une patte d'animal. Mélody nous a présenté un aperçu visuel et la proposition a été accueillie très favorablement par l'ensemble de l'équipe.

## 4. Prochaines séances

La prochaine séance se tiendra le **jeudi 3 décembre 2026 à 12h30**.

Pour les séances suivantes, nous effectuerons les tests du projet à l'école en vue du rendu final. Ces séances se dérouleront donc en présentiel à 42, pour les membres de l'équipe disponibles : 08.12 à 12h30, 11.12. Les dates prévues pour le rendu du projet sont : 17.12, 18.12.

## Résumé de la séance

  - Le développement visuel du frontend se poursuit, notamment avec la mise en place de l'affichage des posts.
  - Les endpoints relatifs aux avatars et à la messagerie sont terminés.
  - L'implémentation de la traduction avec next-intl a commencé.
  - Plusieurs décisions ont été prises concernant la visibilité des profils, les posts et les fonctionnalités secondaires. 
  - La prochaine séance est fixée au **3 décembre 2026**.

**Ce PV a été rédigé par mrosset, le 03 décembre 2026**
