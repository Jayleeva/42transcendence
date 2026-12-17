# Documentation technique de l’API Lauzanimo

*Rédaction, structuration et vérification technique : Lisa Labatut (llabatut), Tech Lead.*

# Généralités

Format des erreurs personnalisées :

```
{
  "statusCode": 400,
  "errors": [
    {
      "field": "email",
      "code": "EMAIL_INVALID_FORMAT"
    }
  ]
}
```

- Plusieurs erreurs peuvent être retournées simultanément.
- Le champ `field` est facultatif.
- Les propriétés non autorisées dans les DTO peuvent générer un HTTP 400 avec un message de validation non personnalisé.

Tous les endpoints REST de l'API nécessitent une session authentifiée (`transcendence.sid`), sont protégés par `SessionGuard` et peuvent retourner un HTTP 401 `NOT_AUTHENTICATED`, à l'exception des routes suivantes :

- POST `/api/auth/register`
- POST `/api/auth/login`
- POST `/api/auth/logout`
- GET `/api/auth/42`
- GET `/api/auth/42/callback`

`NOT_AUTHENTICATED` n'est pas répété dans les tableaux ci-dessous.

Ne pas déclencher automatiquement une déconnexion pour tous les HTTP 401 : certains correspondent à des erreurs d'identifiants, de mot de passe ou d'OAuth.

# Sessions et cookies

L'authentification repose sur un système de sessions côté serveur. Les sessions sont stockées dans PostgreSQL et identifiées par un cookie transmis automatiquement par le navigateur lors des requêtes.

Ce mécanisme est commun aux requêtes HTTP et aux connexions WebSocket.

## 1. Architecture

La gestion des sessions repose sur les composants suivants :

| Composant | Rôle |
| --- | --- |
| `express-session` | Gestion du middleware de session |
| `connect-pg-simple` | Stockage des sessions dans PostgreSQL |
| PostgreSQL | Persistance des données de session |
| HashiCorp Vault | Stockage du secret de signature des sessions |
| `SessionGuard` | Protection des endpoints authentifiés |
| `SessionIoAdapter` | Intégration des sessions dans Socket.IO |
| Nginx | Reverse proxy et terminaison TLS |

Contrairement à une authentification basée sur des JWT, les données de session sont conservées côté serveur. Le navigateur possède uniquement un cookie contenant l'identifiant signé de la session.

Cette architecture permet notamment d'invalider une session côté serveur sans attendre l'expiration du cookie.

## 2. Stockage des sessions

Les sessions sont stockées dans une table PostgreSQL nommée `session`, gérée par `connect-pg-simple`.

Cette table est automatiquement créée si elle n'existe pas, grâce à l'option `createTableIfMissing: true`.

Le store utilise le pool de connexions PostgreSQL initialisé par le backend.

**Structure de la table**

| Champ | Description |
| --- | --- |
| `sid` | Identifiant unique de la session |
| `sess` | Données de la session au format JSON |
| `expire` | Date d'expiration de la session côté serveur |

Le stockage dans PostgreSQL permet de conserver les sessions indépendamment du processus backend, notamment lors d'un redémarrage de celui-ci, sous réserve que les données et le secret de signature soient conservés.

**Données applicatives de session**

Les données applicatives sont déclarées dans `src/auth/types/session.d.ts`.

| Champ | Type | Description |
| --- | --- | --- |
| `userId` | string | Identifiant de l'utilisateur authentifié |
| `oauthState` | string | Valeur aléatoire utilisée pour valider le callback OAuth |
| `oauthMode` | `'login'` ou `'link'` | Mode du processus OAuth 42 |
| `oauthLinkUserId` | string | Identifiant de l'utilisateur auquel associer le compte 42 |
| `oauthRedirectUri` | string | URI de callback utilisée lors du processus OAuth |

Tous ces champs sont optionnels.

Une session peut exister sans être authentifiée, notamment pendant un processus OAuth. Seule la présence de `userId` permet au guard de considérer la session comme authentifiée.

## 3. Cookie de session

Le cookie utilisé pour identifier la session est nommé `transcendence.sid`.

**Configuration**

| Attribut | Valeur | Description |
| --- | --- | --- |
| `name` | `transcendence.sid` | Nom du cookie |
| `httpOnly` | `true` | Empêche l'accès au cookie depuis JavaScript |
| `secure` | `true` | Limite la transmission du cookie aux connexions sécurisées |
| `sameSite` | `lax` | Restreint la transmission du cookie lors des requêtes intersites |
| `maxAge` | `86400000` ms | Durée de vie configurée du cookie : 24 heures |
| `path` | `/` | Rend le cookie applicable à l'ensemble du site |
| `domain` | Non défini | Limite le cookie à l'hôte qui l'a émis |

L'attribut `SameSite=Lax` permet notamment la transmission du cookie lors du retour vers l'application par navigation GET depuis le fournisseur OAuth 42.

**Configuration du middleware**

| Option | Valeur | Description |
| --- | --- | --- |
| `resave` | `false` | Évite la réécriture systématique des sessions non modifiées |
| `saveUninitialized` | `false` | Évite la sauvegarde des nouvelles sessions non initialisées |
| `store` | PostgreSQL | Stockage persistant des sessions |
| `secret` | Secret récupéré depuis Vault | Signature des identifiants de session |

**Particularités**

- Le cookie ne contient pas les données personnelles de l'utilisateur.
- L'identifiant de session est signé afin de permettre la détection d'une modification du cookie.
- Le cookie n'est pas accessible via `document.cookie`.
- Le frontend n'a pas besoin de stocker de jeton d'authentification dans le `localStorage` ou le `sessionStorage`.
- La transmission du cookie est assurée automatiquement par le navigateur pour les requêtes de même origine.

## 4. Cycle de vie d'une session

**Création et authentification**

Lors d'une connexion réussie via `POST /api/auth/login` :

1. Les identifiants de connexion sont vérifiés.
2. La session est régénérée.
3. L'identifiant de l'utilisateur est enregistré dans `req.session.userId`.
4. La session est explicitement sauvegardée dans PostgreSQL.
5. La connexion est confirmée par une réponse HTTP 200.

La régénération de la session permet de prévenir les attaques par fixation de session (*session fixation*).

L'inscription via `POST /api/auth/register` ne crée pas automatiquement de session authentifiée.

**Authentification OAuth 42**

Lors de l'initialisation d'un processus OAuth, les informations nécessaires à sa validation sont temporairement enregistrées dans la session.

Ces informations sont consommées et supprimées de la session lors du traitement du callback.

Lors d'une authentification OAuth réussie en mode `login`, la session est régénérée, puis l'identifiant de l'utilisateur est enregistré et sauvegardé.

En mode `link`, le compte 42 est associé à l'utilisateur authentifié sans régénérer sa session existante.

Le fonctionnement détaillé du processus OAuth est présenté dans la section Authentification.

**Utilisation**

Lors d'une requête authentifiée :

1. Le navigateur transmet le cookie de session.
2. Le middleware vérifie la signature de l'identifiant de session.
3. La session correspondante est récupérée depuis PostgreSQL.
4. Les données de session sont accessibles au backend via `req.session`.
5. Le `SessionGuard` vérifie la présence de `req.session.userId` pour les routes protégées.

**Expiration**

La durée de vie configurée du cookie est de 24 heures.

Le store PostgreSQL conserve également une date d'expiration propre à chaque session.

Une session absente, expirée ou détruite ne permet plus d'accéder aux endpoints protégés, même si le navigateur possède encore son ancien cookie.

**Déconnexion**

Lors d'un appel à `POST /api/auth/logout` :

1. L'identifiant de la session actuelle est récupéré.
2. La session est détruite côté serveur.
3. Les connexions WebSocket associées à cette session sont déconnectées.
4. Le cookie `transcendence.sid` est supprimé.
5. Le serveur retourne une réponse HTTP 204.

La déconnexion concerne la session utilisée pour effectuer la requête, et non l'ensemble des sessions de l'utilisateur.

**Suppression du compte**

Lors d'un appel à `DELETE /api/users/me`, l'ensemble des sessions associées à l'utilisateur est invalidé, indépendamment de l'appareil depuis lequel la suppression est effectuée.

La suppression du compte et celle de toutes ses sessions sont réalisées au sein d'une même transaction PostgreSQL, garantissant l'atomicité de ces deux opérations.

Les sessions sont identifiées à partir du champ `userId` contenu dans leurs données JSON.

Après la suppression du compte, la fonction `endSession()`, définie dans `src/auth/session.utils.ts`, assure :

- La destruction de la session actuelle.
- La suppression du cookie de session du navigateur ayant effectué la requête.

Les cookies éventuellement conservés sur les autres appareils ne permettent plus d'accéder aux endpoints protégés, puisque les sessions correspondantes ont été supprimées côté serveur.

Contrairement au logout, la suppression du compte ne déclenche pas directement la déconnexion des sockets associés. Leur déconnexion intervient lors de la vérification périodique de la validité des sessions, effectuée toutes les 30 secondes par le gateway.

## 5. Protection des routes

Les endpoints nécessitant une authentification sont protégés par le `SessionGuard`.

Ce guard vérifie la présence de l'identifiant de l'utilisateur dans la session :

```
if (!req.session.userId) {
    throw new UnauthorizedException({
        statusCode: 401,
        errors: [
            {
                field: 'session',
                code: 'NOT_AUTHENTICATED'
            }
        ]
    });
}
```

**Session non authentifiée**

**HTTP 401 Unauthorized**

```
{
  "statusCode": 401,
  "errors": [
    {
      "field": "session",
      "code": "NOT_AUTHENTICATED"
    }
  ]
}
```

Cette erreur peut notamment être retournée lorsque :

- Aucun cookie de session valide n'est transmis.
- La session a expiré.
- La session a été détruite.
- La session existe mais ne contient pas d'identifiant utilisateur.

Le `SessionGuard` vérifie uniquement la présence de `userId` dans la session. Il n'effectue pas de vérification supplémentaire de l'existence de l'utilisateur en base de données.

**Vérification de l'authentification**

L'endpoint `GET /api/auth/me` permet de récupérer l'utilisateur associé à la session actuelle.

Cet endpoint permet notamment de vérifier l'état de l'authentification lors du chargement de l'application ou après une déconnexion WebSocket initiée par le serveur.

## 6. Gestion du secret de session

Le secret utilisé pour signer les identifiants de session est récupéré depuis HashiCorp Vault via la fonction :

```
getVaultSecret('session_secret')
```

Le backend vérifie au démarrage que ce secret existe et contient au minimum 32 caractères.

Si cette condition n'est pas respectée, le démarrage du backend est interrompu.

Le secret est utilisé pour garantir l'intégrité des identifiants de session. Il n'est pas utilisé pour chiffrer les données stockées dans PostgreSQL.

## 7. HTTPS, reverse proxy et CORS

**Reverse proxy**

Nginx assure la terminaison TLS et redirige les requêtes vers les différents services.

| Chemin | Destination |
| --- | --- |
| `/` | Frontend |
| `/api/` | Backend REST |
| `/socket.io/` | Backend Socket.IO |
| `/uploads/` | Fichiers statiques servis par Nginx |

Le frontend, l'API REST et les connexions WebSocket sont ainsi accessibles depuis une même origine publique.

Nginx transmet notamment l'en-tête suivant au backend :

```
proxy_set_header X-Forwarded-Proto $scheme;
```

Le backend est configuré pour faire confiance à un niveau de proxy :

```
app.getHttpAdapter().getInstance().set('trust proxy', 1);
```

Cette configuration permet à Express de reconnaître le caractère sécurisé d'une requête HTTPS reçue via Nginx, même lorsque la communication interne entre Nginx et le backend utilise HTTP.

Elle permet notamment le bon fonctionnement des cookies configurés avec `secure: true`.

Les versions TLS autorisées par Nginx sont TLS 1.2 et TLS 1.3.

**CORS**

La configuration CORS du backend autorise les requêtes provenant de l'origine définie dans la variable d'environnement `CORS_ORIGIN`.

En l'absence de cette variable, l'origine utilisée par défaut est `http://localhost:3000`.

L'option `credentials: true` autorise l'utilisation des cookies dans les échanges CORS autorisés, sous réserve des règles de transmission des cookies appliquées par le navigateur.

## 8. Intégration WebSocket

Les connexions HTTP et WebSocket utilisent le même middleware de session.

Le `SessionIoAdapter` applique ce middleware aux requêtes Engine.IO afin de récupérer la session associée au cookie transmis lors de l'établissement de la connexion.

**Authentification de la connexion**

Lors de l'établissement d'une connexion WebSocket :

1. L'origine de la requête est vérifiée à partir de `WS_ALLOWED_ORIGINS`.
2. Le middleware récupère la session associée au cookie.
3. La présence de `request.session.userId` est vérifiée.
4. Les identifiants de l'utilisateur et de sa session sont enregistrés dans `socket.data`.

Une connexion ne possédant pas de session authentifiée est rejetée avec l'erreur `NOT_AUTHENTICATED`.

**Invalidation des connexions**

Le gateway conserve l'association entre les connexions WebSocket et leurs sessions.

La validité des sessions associées aux connexions actives est vérifiée périodiquement, toutes les 30 secondes.

Lorsqu'une session n'est plus valide, les sockets associés sont déconnectés.

Lors d'un logout, cette déconnexion est déclenchée directement, sans attendre la prochaine vérification périodique.

Le fonctionnement détaillé des connexions, des événements et de la reconnexion est présenté dans la section WebSockets & Realtime.

# Authentification

L'authentification repose sur un système de sessions côté serveur et propose deux méthodes de connexion :

- Authentification classique par email et mot de passe.
- Authentification via OAuth 2.0 avec le fournisseur 42.

Le backend permet également d'associer un compte 42 à un compte Lauzanimo existant.

Les mots de passe locaux sont hachés à l'aide de l'algorithme Argon2id avec un sel aléatoire avant leur stockage en base de données.

Le fonctionnement des sessions, des cookies et de leur invalidation est détaillé dans la section Sessions et cookies.

## 1. Inscription

`POST /api/auth/register`

Permet de créer un compte utilisateur à partir d'informations personnelles et d'un mot de passe.

**Authentification requise :** Non.

**Request body**

```
{
  "firstname": "Alice",
  "lastname": "Martin",
  "username": "alice42",
  "email": "alice@example.com",
  "password": "ExamplePassword123",
  "birthDate": "2000-05-15"
}
```

| Champ | Type | Obligatoire | Contraintes |
| --- | --- | --- | --- |
| `firstname` | string | Oui | Non vide, 50 caractères maximum |
| `lastname` | string | Oui | Non vide, 50 caractères maximum |
| `username` | string | Oui | 3 à 20 caractères, lettres ASCII, chiffres, tirets et underscores |
| `email` | string | Oui | Adresse email valide et unique |
| `password` | string | Oui | 8 à 128 caractères |
| `birthDate` | string | Oui | Date au format ISO 8601, âge minimum de 18 ans |

Le pseudo doit également être unique.

**Response - HTTP 201 Created**

```
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "username": "alice42",
  "firstname": "Alice",
  "lastname": "Martin",
  "birthDate": "2000-05-15T00:00:00.000Z",
  "avatar": null,
  "bio": null,
  "createdAt": "2026-12-13T12:00:00.000Z"
}
```

**Particularités**

- Les données sont validées avant la création du compte.
- Le mot de passe est haché avec Argon2id avant son stockage.
- Le mot de passe et son hash ne sont jamais inclus dans la réponse.
- L'adresse email n'est pas incluse dans la réponse de cet endpoint.
- L'inscription ne crée pas automatiquement de session authentifiée.

**Erreurs possibles**

| HTTP | Code | Description |
| --- | --- | --- |
| 400 | `FIRSTNAME_INVALID_TYPE` | Type de prénom invalide |
| 400 | `FIRSTNAME_REQUIRED` | Prénom obligatoire |
| 400 | `FIRSTNAME_TOO_LONG` | Prénom trop long |
| 400 | `LASTNAME_INVALID_TYPE` | Type de nom invalide |
| 400 | `LASTNAME_REQUIRED` | Nom obligatoire |
| 400 | `LASTNAME_TOO_LONG` | Nom trop long |
| 400 | `USERNAME_INVALID_TYPE` | Type de pseudo invalide |
| 400 | `USERNAME_REQUIRED` | Pseudo obligatoire |
| 400 | `USERNAME_INVALID_LENGTH` | Longueur du pseudo invalide |
| 400 | `USERNAME_INVALID_FORMAT` | Format du pseudo invalide |
| 400 | `EMAIL_REQUIRED` | Email obligatoire |
| 400 | `EMAIL_INVALID_FORMAT` | Format d'email invalide |
| 400 | `PASSWORD_INVALID_TYPE` | Type de mot de passe invalide |
| 400 | `PASSWORD_REQUIRED` | Mot de passe obligatoire |
| 400 | `PASSWORD_TOO_SHORT` | Mot de passe trop court |
| 400 | `PASSWORD_TOO_LONG` | Mot de passe trop long |
| 400 | `BIRTHDATE_REQUIRED` | Date de naissance requise |
| 400 | `BIRTHDATE_INVALID_FORMAT` | Format invalide pour la date de naissance |
| 400 | `BIRTHDATE_TOO_YOUNG` | Limite d'âge 18 ans minimum |
| 409 | `EMAIL_ALREADY_EXISTS` | Email déjà utilisé |
| 409 | `USERNAME_ALREADY_EXISTS` | Pseudo déjà utilisé |
| 409 | `UNIQUE_CONSTRAINT_VIOLATION` | Contrainte d'unicité violée |

## 2. Connexion

`POST /api/auth/login`

Permet d'authentifier un utilisateur à partir de son adresse email et de son mot de passe.

**Authentification requise :** Non.

**Request body**

```
{
  "email": "alice@example.com",
  "password": "ExamplePassword123"
}
```

| Champ | Type | Obligatoire | Contraintes |
| --- | --- | --- | --- |
| `email` | string | Oui | Adresse email valide |
| `password` | string | Oui | Non vide |

**Response - HTTP 200 OK**

Aucun corps de réponse.

Le serveur transmet le cookie de session `transcendence.sid` via l'en-tête `Set-Cookie`.

**Particularités**

- L'utilisateur est recherché à partir de son adresse email.
- Le mot de passe fourni est vérifié à partir du hash enregistré en base de données.
- En cas de succès, la session est régénérée afin de prévenir les attaques par fixation de session.
- L'identifiant de l'utilisateur est enregistré dans la nouvelle session.
- La session est sauvegardée avant la confirmation de la connexion.
- Les informations de l'utilisateur authentifié sont accessibles via `GET /api/auth/me`.

Une même erreur `INVALID_CREDENTIALS` est retournée dans les cas suivants :

- L'adresse email ne correspond à aucun utilisateur.
- Le mot de passe est incorrect.
- Le compte ne possède pas de mot de passe local.

Cette uniformisation évite de révéler directement l'existence d'un compte lors d'une tentative de connexion.

**Erreurs possibles**

| HTTP | Code | Description |
| --- | --- | --- |
| 400 | `EMAIL_REQUIRED` | Email obligatoire |
| 400 | `EMAIL_INVALID_FORMAT` | Format d'email invalide |
| 400 | `PASSWORD_INVALID_TYPE` | Type de mot de passe invalide |
| 400 | `PASSWORD_REQUIRED` | Mot de passe obligatoire |
| 401 | `INVALID_CREDENTIALS` | Email ou mot de passe incorrect |

## 3. Récupération de l'utilisateur authentifié

`GET /api/auth/me`

Permet de récupérer les informations de l'utilisateur associé à la session actuelle.

**Authentification requise :** Oui.

**Paramètres :** Aucun.

**Response - HTTP 200 OK**

```
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "username": "alice42",
  "firstname": "Alice",
  "lastname": "Martin",
  "birthDate": "2000-05-15T00:00:00.000Z",
  "avatar": null,
  "bio": null,
  "createdAt": "2026-12-13T12:00:00.000Z",
  "email": "alice@example.com"
}
```

| Champ | Type | Description |
| --- | --- | --- |
| `id` | string | Identifiant UUID de l'utilisateur |
| `username` | string | Pseudo |
| `firstname` | string | Prénom |
| `lastname` | string | Nom |
| `birthDate` | string ou null | Date de naissance au format ISO 8601 |
| `avatar` | string ou null | Chemin de l'image de profil |
| `bio` | string ou null | Biographie |
| `createdAt` | string | Date de création du compte au format ISO 8601 |
| `email` | string | Adresse email |

**Particularités**

- L'identifiant de l'utilisateur est récupéré depuis la session.
- Aucun identifiant utilisateur n'est fourni dans la requête.
- La réponse inclut l'adresse email de l'utilisateur authentifié.
- Le mot de passe et son hash ne sont jamais retournés.
- La date de naissance peut être absente pour un compte créé via OAuth.
- Cet endpoint utilise la même méthode de récupération des données que `GET /api/users/me`.
- Il permet également de vérifier l'état de l'authentification.

**Erreurs possibles**

| HTTP | Code | Description |
| --- | --- | --- |
| 404 | `USER_NOT_FOUND` | Utilisateur introuvable |

## 4. Déconnexion

`POST /api/auth/logout`

Permet de mettre fin à la session actuelle.

**Authentification requise :** Non. L'endpoint peut être appelé même en l'absence de session authentifiée, notamment afin de supprimer un éventuel cookie de session résiduel.

**Request body :** Aucun.

**Response - HTTP 204 No Content**

Aucun corps de réponse.

**Particularités**

- La session actuelle est détruite côté serveur.
- Les connexions WebSocket associées à cette session sont immédiatement déconnectées.
- Le cookie `transcendence.sid` est supprimé du navigateur.
- Les autres sessions de l'utilisateur ne sont pas affectées.

**Erreurs possibles :** Aucune erreur personnalisée supplémentaire.

## 5. Modification du mot de passe

`PATCH /api/auth/password`

Permet à l'utilisateur authentifié de modifier son mot de passe local.

**Authentification requise :** Oui.

**Request body**

```
{
  "currentPassword": "ExamplePassword123",
  "newPassword": "NewExamplePassword456"
}
```

| Champ | Type | Obligatoire | Contraintes |
| --- | --- | --- | --- |
| `currentPassword` | string | Oui | Non vide |
| `newPassword` | string | Oui | 8 à 128 caractères |

**Response - HTTP 204 No Content**

Aucun corps de réponse.

**Particularités**

- L'utilisateur est identifié à partir de sa session.
- Le mot de passe actuel est vérifié avant toute modification.
- Le nouveau mot de passe est haché avec Argon2id avant son stockage.
- La session actuelle reste valide après la modification.
- Les autres sessions de l'utilisateur ne sont pas invalidées.
- Un compte ne possédant pas de mot de passe local ne peut pas utiliser cet endpoint.
- Aucune vérification n'impose que le nouveau mot de passe soit différent de l'ancien.

**Erreurs possibles**

| HTTP | Code | Description |
| --- | --- | --- |
| 400 | `CURRENT_PASSWORD_INVALID_TYPE` | Le mot de passe actuel doit être une chaîne de caractères |
| 400 | `CURRENT_PASSWORD_REQUIRED` | Mot de passe actuel obligatoire |
| 400 | `PASSWORD_INVALID_TYPE` | Type de mot de passe invalide |
| 400 | `PASSWORD_REQUIRED` | Mot de passe obligatoire |
| 400 | `PASSWORD_TOO_SHORT` | Mot de passe trop court |
| 400 | `PASSWORD_TOO_LONG` | Mot de passe trop long |
| 400 | `PASSWORD_NOT_SET` | Pas de mot de passe local (OAuth 42) |
| 401 | `INVALID_CURRENT_PASSWORD` | Mot de passe actuel incorrect |

Les erreurs de validation relatives au nouveau mot de passe sont associées au champ `newPassword`.

## 6. Connexion via OAuth 42

`GET /api/auth/42`

Permet d'initialiser un processus d'authentification OAuth 2.0 auprès du fournisseur 42.

Cet endpoint permet aussi bien la connexion à un compte Lauzanimo déjà associé à une identité 42 que la création d'un nouveau compte via OAuth.

**Authentification requise :** Non.

Le processus de connexion OAuth est destiné aux utilisateurs non authentifiés. La présence d'une session authentifiée entraîne un conflit lors du traitement du callback.

**Paramètres :** Aucun.

**Response - HTTP 302 Found**

Redirection vers la page d'autorisation OAuth de 42 :

`https://api.intra.42.fr/oauth/authorize`

**Paramètres transmis au fournisseur OAuth**

| Paramètre | Valeur |
| --- | --- |
| `client_id` | Identifiant de l'application OAuth |
| `redirect_uri` | URI de callback correspondant à l'environnement |
| `response_type` | `code` |
| `scope` | `public` |
| `state` | Valeur aléatoire générée par le backend |

**Initialisation du processus OAuth**

Le backend génère une valeur `state` à partir de 32 octets aléatoires, encodés en hexadécimal.

Les informations suivantes sont enregistrées dans la session :

- `oauthState` : valeur utilisée pour valider le callback.
- `oauthMode` : `login`.
- `oauthRedirectUri` : URI de callback sélectionnée.

L'éventuelle valeur `oauthLinkUserId` d'une tentative précédente est supprimée.

La session est explicitement sauvegardée avant la redirection vers 42.

**Sélection de l'environnement**

L'URI de callback est sélectionnée à partir du nom d'hôte de la requête.

| Nom d'hôte | Variable d'environnement |
| --- | --- |
| `localhost` | `FT_CALLBACK_URL_LOCAL` |
| `lauzanimo.ch` | `FT_CALLBACK_URL_REMOTE` |

Un nom d'hôte non reconnu ou une configuration manquante empêche l'initialisation du processus OAuth.

**Erreurs possibles**

| HTTP | Code | Description |
| --- | --- | --- |
| 500 | `OAUTH_NOT_CONFIGURED` | Configuration OAuth manquante côté serveur |

## 7. Association d'un compte 42

`GET /api/auth/42/link`

Permet d'initialiser l'association d'une identité 42 à un compte Lauzanimo existant.

Une fois l'association effectuée, l'utilisateur peut se connecter à son compte Lauzanimo via OAuth 42 tout en conservant son mot de passe local, s'il en possède un.

**Authentification requise :** Oui.

**Paramètres :** Aucun.

**Response - HTTP 302 Found**

Redirection vers la page d'autorisation OAuth de 42.

**Initialisation du processus OAuth**

Le mécanisme de redirection est identique à celui de `GET /api/auth/42`, à l'exception des informations suivantes enregistrées dans la session :

- `oauthMode` : `link`.
- `oauthLinkUserId` : identifiant de l'utilisateur actuellement authentifié.

L'enregistrement de cet identifiant permet de vérifier, lors du callback, que la session correspond toujours à l'utilisateur ayant initié l'association.

**Particularités**

- L'association nécessite une session authentifiée.
- L'identité 42 doit être explicitement autorisée par son propriétaire.
- L'association ne crée pas de nouveau compte Lauzanimo.
- Les données du profil Lauzanimo existant ne sont pas remplacées par celles du profil 42.
- Le mot de passe local et la session authentifiée sont conservés.
- Une identité 42 ne peut pas être associée à plusieurs comptes Lauzanimo.
- Un compte Lauzanimo ne peut pas être associé à une seconde identité 42 via cet endpoint.

**État de l'intégration**

Cette fonctionnalité est implémentée côté backend, mais n'est pas intégrée à l'interface frontend dans la version actuelle de l'application.

L'association ne peut donc pas être initiée depuis l'interface utilisateur.

**Erreurs possibles**

| HTTP | Code | Description |
| --- | --- | --- |
| 500 | `OAUTH_NOT_CONFIGURED` | Configuration OAuth manquante côté serveur |

Les erreurs liées à l'association elle-même sont retournées lors du traitement du callback OAuth.

## 8. Callback OAuth 42

`GET /api/auth/42/callback`

Permet de traiter la réponse du fournisseur OAuth après l'autorisation ou le refus de l'utilisateur.

Cet endpoint est commun aux processus de connexion et d'association.

L'endpoint n'est pas protégé par le `SessionGuard`.

La validité de la session et son état d'authentification sont vérifiés directement dans le callback, en fonction du mode OAuth initialisé.

**Query parameters**

| Paramètre | Type | Obligatoire | Description |
| --- | --- | --- | --- |
| `state` | string | Oui | Valeur de vérification transmise lors de l'initialisation |
| `code` | string | Conditionnel | Code d'autorisation fourni par 42 en cas de succès |
| `error` | string | Non | Erreur éventuellement retournée par le fournisseur OAuth |

Le mode OAuth n'est pas transmis dans les paramètres de la requête. Il est récupéré depuis la session.

**Validation de la tentative OAuth**

Le backend récupère les informations enregistrées dans la session, puis les supprime et sauvegarde la session.

Cette consommation des informations OAuth empêche la réutilisation ultérieure de la même tentative.

Le backend vérifie ensuite :

- La présence et la correspondance du paramètre `state`.
- La présence de l'URI de callback enregistrée.
- La validité du mode OAuth (`login` ou `link`).
- L'absence d'erreur retournée par le fournisseur.
- La présence du code d'autorisation.
- La compatibilité de la session actuelle avec le mode OAuth.

En mode `login`, aucune session authentifiée ne doit être active.

En mode `link`, la session doit toujours appartenir à l'utilisateur ayant initié l'association.

**Échange du code d'autorisation**

Le backend échange le code d'autorisation contre un access token auprès de :

`POST https://api.intra.42.fr/oauth/token`

Les paramètres transmis sont les suivants :

| Paramètre | Valeur |
| --- | --- |
| `grant_type` | `authorization_code` |
| `client_id` | `FT_CLIENT_ID` |
| `client_secret` | `FT_CLIENT_SECRET` |
| `code` | Code d'autorisation reçu |
| `redirect_uri` | URI enregistrée lors de l'initialisation |

La requête utilise le format `application/x-www-form-urlencoded`.

**Récupération du profil 42**

L'access token est utilisé pour récupérer le profil utilisateur auprès de :

`GET https://api.intra.42.fr/v2/me`

Il est transmis via l'en-tête `Authorization` avec le schéma `Bearer`.

Les informations suivantes sont extraites du profil :

| Champ 42 | Champ Lauzanimo | Description |
| --- | --- | --- |
| `id` | `providerAccountId` | Identifiant unique de l'identité 42, converti en string |
| `login` | `username` | Pseudo |
| `email` | `email` | Adresse email |
| `first_name` | `firstname` | Prénom |
| `last_name` | `lastname` | Nom |

Les champs `id`, `login` et `email` doivent être présents et posséder le type attendu.

En l'absence d'un prénom ou d'un nom valide, une chaîne vide est utilisée.

Les requêtes d'échange du code et de récupération du profil disposent chacune d'un timeout de 10 secondes.

**Mode login - Compte existant**

Le backend recherche une association OAuth correspondant au fournisseur `42` et à l'identifiant de l'identité récupérée.

Si une association existe, l'utilisateur Lauzanimo correspondant est authentifié.

La session est régénérée, puis l'identifiant de l'utilisateur est enregistré et sauvegardé.

**Mode login - Nouveau compte**

Si aucune association OAuth n'existe, le backend vérifie que l'adresse email récupérée n'est pas déjà utilisée par un compte Lauzanimo.

Si cette adresse est disponible :

- Un nouveau compte Lauzanimo est créé à partir des informations du profil 42.
- Une association OAuth est créée pour ce compte.
- Ces deux opérations sont réalisées dans une même transaction PostgreSQL.
- La session est régénérée et l'utilisateur est authentifié.

Le compte est créé sans mot de passe local et sans date de naissance renseignée.

Le contrôle de l'âge minimum intervient lors du renseignement ultérieur de la date de naissance via la modification du profil.

Si l'adresse email appartient déjà à un compte Lauzanimo, la création est refusée avec l'erreur `OAUTH_EMAIL_ALREADY_REGISTERED`.

Aucune association automatique n'est effectuée à partir de l'adresse email.

**Mode link - Association à un compte existant**

Le backend vérifie que l'identité 42 n'est pas déjà associée à un compte Lauzanimo.

Il vérifie également que l'utilisateur authentifié ne possède pas déjà une association avec le fournisseur 42.

Si ces conditions sont respectées, une nouvelle association OAuth est créée pour le compte Lauzanimo existant.

La session et le mot de passe de l'utilisateur ne sont pas modifiés.

**Response - HTTP 303 See Other**

En cas de succès, le navigateur est redirigé vers le frontend.

| Mode | Destination |
| --- | --- |
| `login` | `/feed` |
| `link` | `/profile-student` |

Aucun payload JSON de succès n'est retourné.

En cas d'erreur personnalisée, le backend retourne une réponse HTTP contenant le code d'erreur correspondant, conformément au format général de l'API.

**Sécurité et particularités**

- Le paramètre `state` permet de protéger le processus OAuth contre les attaques CSRF visant le callback.
- Les informations temporaires du processus OAuth sont conservées côté serveur.
- L'association repose sur l'identifiant unique fourni par 42, et non sur l'adresse email.
- L'access token OAuth est utilisé côté serveur pour récupérer le profil 42.
- L'access token n'est ni transmis au frontend ni conservé dans la session ou en base de données.
- L'authentification au sein de Lauzanimo repose ensuite sur une session classique, indépendamment du fournisseur utilisé.

**Limitation fonctionnelle**

L'association OAuth n'étant pas intégrée au frontend, un utilisateur disposant déjà d'un compte Lauzanimo utilisant son adresse email 42 ne peut pas effectuer cette association depuis l'interface actuelle.

La tentative de connexion OAuth retourne alors l'erreur `OAUTH_EMAIL_ALREADY_REGISTERED` si aucune association avec cette identité 42 n'existe.

**Erreurs possibles**

| HTTP | Code | Description |
| --- | --- | --- |
| 401 | `OAUTH_INVALID_STATE` | État OAuth absent ou invalide |
| 401 | `OAUTH_ACCESS_DENIED` | L'utilisateur a refusé l'autorisation |
| 401 | `OAUTH_PROVIDER_ERROR` | 42 a renvoyé une autre erreur |
| 401 | `OAUTH_MISSING_CODE` | Aucun code reçu alors qu'aucune erreur n'a été signalée |
| 401 | `OAUTH_LINK_SESSION_INVALID` | Session invalide |
| 401 | `OAUTH_TOKEN_EXCHANGE_FAILED` | Échec de l'échange du code d'autorisation contre un token |
| 401 | `OAUTH_PROFILE_FETCH_FAILED` | Impossible de récupérer le profil utilisateur auprès de 42 |
| 409 | `OAUTH_SESSION_CONFLICT` | Une session Lauzanimo est déjà authentifiée lors d'une tentative de connexion OAuth |
| 409 | `OAUTH_ACCOUNT_ALREADY_LINKED` | Conflit d'association |
| 409 | `OAUTH_ALREADY_LINKED` | Le compte Lauzanimo est déjà associé à un compte 42 |
| 409 | `OAUTH_EMAIL_ALREADY_REGISTERED` | L'email 42 appartient déjà à un compte Lauzanimo ; association nécessaire |
| 409 | `EMAIL_ALREADY_EXISTS` | Email déjà utilisé |
| 409 | `USERNAME_ALREADY_EXISTS` | Pseudo déjà utilisé |
| 409 | `UNIQUE_CONSTRAINT_VIOLATION` | Contrainte d'unicité violée |
| 500 | `OAUTH_NOT_CONFIGURED` | Configuration OAuth manquante côté serveur |
| 500 | `OAUTH_INVALID_RESPONSE` | Réponse du serveur OAuth invalide |
| 500 | `OAUTH_INVALID_PROFILE` | Profil renvoyé par 42 incomplet ou invalide |
| 502 | `OAUTH_PROVIDER_UNAVAILABLE` | Service OAuth indisponible |

# Utilisateurs

Le module Utilisateurs permet de rechercher des utilisateurs, de consulter leurs profils et de gérer son propre compte.

Tous les endpoints nécessitent une session authentifiée. Les informations sensibles, notamment le mot de passe, ne sont jamais retournées. L'adresse email est uniquement incluse dans les réponses concernant le propre profil de l'utilisateur connecté.

## 1. Rechercher des utilisateurs

GET `/api/users`

Retourne une liste paginée d'utilisateurs, avec possibilité de filtrer les résultats par pseudo, prénom ou nom.

**Query parameters**

| Champ | Type | Obligatoire | Contraintes | Défaut |
| --- | --- | --- | --- | --- |
| `search` | string | Non | Maximum 50 caractères | - |
| `take` | integer | Non | 1 à 50 | 20 |
| `skip` | integer | Non | Minimum 0 | 0 |

**Request body :** aucun.

**Response - 200 OK**

```
[
  {
    "id": "0203a552-87d5-4418-bb09-32efea1d6eaf",
    "username": "Bob",
    "firstname": "Bob",
    "lastname": "Martin",
    "birthDate": "2000-05-12T00:00:00.000Z",
    "avatar": null,
    "bio": "Passionné par les animaux.",
    "createdAt": "2026-11-30T17:22:34.845Z"
  }
]
```

**Particularités**

- L'utilisateur connecté est exclu des résultats.
- La recherche est partielle et insensible à la casse.
- Les espaces en début et fin de `search` sont automatiquement supprimés.
- Sans recherche, retourne les utilisateurs dans la limite de la pagination.
- Les résultats sont triés par `username` croissant.
- Si aucun utilisateur ne correspond à la recherche, retourne `[]`.
- Les champs `avatar`, `bio` et `birthDate` peuvent être `null`.

**Erreurs possibles**

| HTTP | Code | Description |
| --- | --- | --- |
| 400 | SEARCH_INVALID_TYPE | Le terme recherché doit être une chaîne de caractères |
| 400 | SEARCH_TOO_LONG | Le terme recherché dépasse 50 caractères |
| 400 | TAKE_INVALID_TYPE | Le paramètre take doit être un entier |
| 400 | TAKE_TOO_SMALL | Le paramètre take est inférieur à 1 |
| 400 | TAKE_TOO_LARGE | Le paramètre take est supérieur à 50 |
| 400 | SKIP_INVALID_TYPE | Le paramètre skip doit être un entier |
| 400 | SKIP_NEGATIVE | Le paramètre skip est négatif |

## 2. Récupérer mon profil

GET `/api/users/me`

Retourne les informations du profil de l'utilisateur connecté, y compris son adresse email.

**Request body :** aucun.

**Response - 200 OK**

```
{
  "id": "90ac7969-f128-4a4b-8b29-79f75853cfbd",
  "username": "Alice",
  "firstname": "Alice",
  "lastname": "Dupont",
  "birthDate": "1999-04-15T00:00:00.000Z",
  "avatar": null,
  "bio": null,
  "createdAt": "2026-11-30T17:22:34.845Z",
  "email": "alice@example.com"
}
```

**Particularités**

- L'identifiant de l'utilisateur est récupéré depuis la session.
- La réponse est identique à celle de `GET /api/auth/me`.

**Erreurs possibles**

| HTTP | Code | Description |
| --- | --- | --- |
| 404 | USER_NOT_FOUND | Utilisateur introuvable |

## 3. Récupérer le profil d'un utilisateur

GET `/api/users/:id`

Retourne les informations publiques d'un utilisateur à partir de son identifiant.

**Path parameters**

| Champ | Type | Description |
| --- | --- | --- |
| `id` | UUID | Identifiant de l'utilisateur |

**Request body :** aucun.

**Response - 200 OK**

```
{
  "id": "0203a552-87d5-4418-bb09-32efea1d6eaf",
  "username": "Bob",
  "firstname": "Bob",
  "lastname": "Martin",
  "birthDate": "2000-05-12T00:00:00.000Z",
  "avatar": null,
  "bio": "Passionné par les animaux.",
  "createdAt": "2026-11-30T17:22:34.845Z"
}
```

**Particularités**

- Il n'est pas nécessaire d'être ami avec l'utilisateur pour consulter son profil.
- L'adresse email n'est pas retournée.

**Erreurs possibles**

| HTTP | Code | Description |
| --- | --- | --- |
| 400 | ID_INVALID_FORMAT | L'identifiant n'est pas un UUID valide |
| 404 | USER_NOT_FOUND | Utilisateur introuvable |

## 4. Modifier mon profil

PATCH `/api/users/me`

Modifie les informations du profil de l'utilisateur connecté.

**Request body**

```
{
  "firstname": "Alice",
  "lastname": "Dupont",
  "username": "Alice42",
  "bio": "Bienvenue sur mon profil !"
}
```

| Champ | Type | Obligatoire | Contraintes |
| --- | --- | --- | --- |
| `firstname` | string | Non | Non vide, maximum 50 caractères |
| `lastname` | string | Non | Non vide, maximum 50 caractères |
| `username` | string | Non | 3 à 20 caractères, lettres ASCII, chiffres, tirets et underscores |
| `birthDate` | string | Non | YYYY-MM-DD, 18 ans minimum |
| `bio` | string ou null | Non | Maximum 300 caractères |

**Response - 200 OK**

```
{
  "id": "90ac7969-f128-4a4b-8b29-79f75853cfbd",
  "username": "Alice42",
  "firstname": "Alice",
  "lastname": "Dupont",
  "birthDate": "1999-04-15T00:00:00.000Z",
  "avatar": null,
  "bio": "Bienvenue sur mon profil !",
  "createdAt": "2026-11-30T17:22:34.845Z",
  "email": "alice@example.com"
}
```

**Particularités**

- Seuls les champs transmis sont modifiés.
- Le pseudo est unique et insensible à la casse.
- La date de naissance peut uniquement être renseignée si elle est actuellement `null`. Une fois enregistrée, elle ne peut plus être modifiée.
- La valeur `null` permet de supprimer la biographie.
- L'adresse email, le mot de passe et l'avatar ne sont pas modifiables via cet endpoint.
- La réponse contient le profil complet actualisé.

**Erreurs possibles**

| HTTP | Code | Description |
| --- | --- | --- |
| 400 | FIRSTNAME_INVALID_TYPE | Type de prénom invalide |
| 400 | FIRSTNAME_REQUIRED | Le prénom ne peut pas être vide |
| 400 | FIRSTNAME_TOO_LONG | Le prénom dépasse 50 caractères |
| 400 | LASTNAME_INVALID_TYPE | Type de nom invalide |
| 400 | LASTNAME_REQUIRED | Le nom ne peut pas être vide |
| 400 | LASTNAME_TOO_LONG | Le nom dépasse 50 caractères |
| 400 | USERNAME_INVALID_TYPE | Type de pseudo invalide |
| 400 | USERNAME_REQUIRED | Le pseudo ne peut pas être vide |
| 400 | USERNAME_INVALID_LENGTH | Le pseudo doit contenir entre 3 et 20 caractères |
| 400 | USERNAME_INVALID_FORMAT | Le pseudo contient des caractères non autorisés |
| 400 | BIRTHDATE_INVALID_FORMAT | Format invalide pour la date de naissance |
| 400 | BIRTHDATE_TOO_YOUNG | L'utilisateur doit avoir au minimum 18 ans |
| 400 | BIO_INVALID_TYPE | La biographie doit être une chaîne de caractères ou null |
| 400 | BIO_TOO_LONG | La biographie dépasse 300 caractères |
| 409 | USERNAME_ALREADY_EXISTS | Pseudo déjà utilisé |
| 409 | BIRTHDATE_ALREADY_SET | Date de naissance déjà renseignée |
| 409 | UNIQUE_CONSTRAINT_VIOLATION | Contrainte d'unicité violée |

## 5. Ajouter ou remplacer mon avatar

POST `/api/users/me/avatar`

Enregistre une nouvelle photo de profil pour l'utilisateur connecté.

**Content-Type :** `multipart/form-data`

**Request body**

| Champ | Type | Obligatoire | Contraintes |
| --- | --- | --- | --- |
| `avatar` | file | Oui | Un seul fichier, maximum 10 Mio |

**Response - 200 OK**

Retourne le profil complet actualisé, avec la nouvelle valeur du champ `avatar`, selon la même structure que `GET /api/users/me`.

**Particularités**

- Seuls les types MIME commençant par `image/` sont acceptés par le filtre d'upload, à l'exception du SVG.
- Aucun champ supplémentaire n'est autorisé.
- L'image est redimensionnée à 512 × 512 pixels avec le mode `cover`.
- Si un avatar existe déjà, il est remplacé et l'ancien fichier est supprimé après la mise à jour du profil.
- En cas d'échec de la mise à jour en base de données, le nouveau fichier est supprimé.

Le traitement et le stockage des images sont détaillés dans la section Images.

**Erreurs possibles**

| HTTP | Code | Description |
| --- | --- | --- |
| 400 | FILE_REQUIRED | Aucun fichier transmis dans le champ avatar |
| 400 | INVALID_FILE_TYPE | Type de fichier non autorisé |
| 400 | INVALID_UPLOAD | Upload invalide : mauvais nom de champ, plusieurs fichiers ou champs supplémentaires |
| 404 | USER_NOT_FOUND | Utilisateur introuvable |
| 413 | FILE_TOO_LARGE | Le fichier dépasse 10 Mio |

## 6. Supprimer mon avatar

DELETE `/api/users/me/avatar`

Supprime la photo de profil de l'utilisateur connecté.

**Request body :** aucun.

**Response - 204 No Content**

Aucun contenu retourné.

**Particularités**

- Le champ `avatar` est réinitialisé à `null`.
- Le fichier correspondant est supprimé du stockage.
- Si l'utilisateur ne possède aucun avatar, l'endpoint retourne également un succès.

**Erreurs possibles**

| HTTP | Code | Description |
| --- | --- | --- |
| 404 | USER_NOT_FOUND | Utilisateur introuvable |

## 7. Supprimer mon compte

DELETE `/api/users/me`

Supprime définitivement le compte de l'utilisateur connecté.

**Request body :** aucun.

**Response - 204 No Content**

Aucun contenu retourné.

**Particularités**

- L'identifiant du compte à supprimer est récupéré depuis la session.
- Les données associées sont supprimées conformément aux relations de suppression en cascade définies dans le schéma Prisma, notamment les animaux, publications, commentaires, likes, relations d'amitié et comptes OAuth associés.
- Les messages envoyés par l'utilisateur et ses appartenances aux conversations sont également supprimés.
- Le répertoire de stockage associé à l'utilisateur est supprimé.
- La suppression du compte et de l'ensemble de ses sessions en base de données est effectuée dans une même transaction.
- Le cookie de session du navigateur ayant effectué la requête est supprimé.
- L'utilisateur est déconnecté de l'ensemble de ses appareils. Les connexions WebSocket restantes sont invalidées lors de la vérification périodique des sessions.

**Erreurs possibles**

| HTTP | Code | Description |
| --- | --- | --- |
| 404 | USER_NOT_FOUND | Utilisateur introuvable |

# Amitiés

Les demandes d'amis sont gérées séparément des notifications. Une amitié doit être acceptée par le destinataire de la demande pour devenir effective.

Une demande refusée ou annulée est supprimée de la base de données. La suppression d'une amitié ne génère ni notification ni événement WebSocket.

Toutes les dates sont retournées au format ISO 8601 UTC.

**Identifiants utilisés**

| Action | Identifiant à utiliser | Paramètre |
| --- | --- | --- |
| Envoyer une demande | ID de l'utilisateur | `receiverId` |
| Accepter une demande | ID de la demande | `id` |
| Refuser une demande | ID de la demande | `id` |
| Annuler une demande | ID de la demande | `id` |
| Récupérer les amis | ID de l'utilisateur | `id` |
| Supprimer un ami | ID de l'utilisateur | `userId` |

**Attention :** l'identifiant d'une demande d'ami correspond à l'identifiant de la relation `Friendship`, et non à celui de l'utilisateur concerné.

## 1. Envoyer une demande d'ami

POST `/api/friend-requests`

Envoie une demande d'ami à un autre utilisateur.

**Request body**

```
{
  "receiverId": "0203a552-87d5-4418-bb09-32efea1d6eaf"
}
```

| Champ | Type | Obligatoire |
| --- | --- | --- |
| `receiverId` | UUID v4 | Oui |

**Response - 201 Created**

```
{
  "id": "95968c41-dcee-42e4-9251-5d760a62935e",
  "requesterId": "90ac7969-f128-4a4b-8b29-79f75853cfbd",
  "receiverId": "0203a552-87d5-4418-bb09-32efea1d6eaf",
  "status": "PENDING",
  "createdAt": "2026-12-13T14:00:00.000Z",
  "updatedAt": "2026-12-13T14:00:00.000Z"
}
```

**Particularités**

- L'identifiant de l'expéditeur est récupéré depuis la session.
- La demande est créée avec le statut `PENDING`.
- L'existence d'une relation est vérifiée dans les deux sens.
- Une demande croisée ne provoque pas automatiquement son acceptation.
- L'événement `friendRequestChanged` est envoyé aux deux utilisateurs.
- Aucune notification n'est créée.

**Erreurs possibles**

| HTTP | Code | Description |
| --- | --- | --- |
| 400 | RECEIVER_ID_REQUIRED | Identifiant du destinataire manquant |
| 400 | RECEIVER_ID_INVALID | UUID du destinataire invalide |
| 400 | CANNOT_FRIEND_YOURSELF | Demande d’amitié envers soi-même |
| 404 | USER_NOT_FOUND | Utilisateur introuvable |
| 409 | ALREADY_FRIENDS | Utilisateurs déjà amis |
| 409 | FRIEND_REQUEST_ALREADY_EXISTS | Une demande est déjà en attente |
| 409 | FRIENDSHIP_ALREADY_EXISTS | Une relation existe déjà ou conflit d’unicité |

## 2. Récupérer les demandes d'amis

GET `/api/friend-requests`

Retourne les demandes d'amis en attente reçues et envoyées par l'utilisateur connecté.

**Request body :** aucun.

**Response - 200 OK**

```
{
  "received": [
    {
      "id": "95968c41-dcee-42e4-9251-5d760a62935e",
      "status": "PENDING",
      "createdAt": "2026-12-13T14:00:00.000Z",
      "requester": {
        "id": "90ac7969-f128-4a4b-8b29-79f75853cfbd",
        "username": "Alice",
        "firstname": "Alice",
        "lastname": "Smith",
        "avatar": null
      }
    }
  ],
  "sent": [
    {
      "id": "2fa1cee8-3ee1-46ff-8819-ff5f6a9b437f",
      "status": "PENDING",
      "createdAt": "2026-12-13T15:00:00.000Z",
      "receiver": {
        "id": "6127c6e0-8524-4d7b-901a-ad445700e0bd",
        "username": "Charlie",
        "firstname": "Charlie",
        "lastname": "Brown",
        "avatar": null
      }
    }
  ]
}
```

**Particularités**

- `received` contient les demandes reçues.
- `sent` contient les demandes envoyées.
- Seules les demandes ayant le statut `PENDING` sont retournées.
- Chaque tableau est trié par `createdAt` décroissant (les demandes les plus récentes en premier).
- `requester` représente l'expéditeur d'une demande reçue.
- `receiver` représente le destinataire d'une demande envoyée.
- Le champ `id` de chaque demande correspond à l'identifiant de la relation, et non à celui d'un utilisateur.
- `avatar` peut être `null`.
- En l'absence de demandes, les tableaux correspondants sont vides.

Exemple sans demande en attente :

```
{
  "received": [],
  "sent": []
}
```

**Erreurs possibles :** aucune erreur personnalisée supplémentaire.

## 3. Accepter une demande d'ami

PATCH `/api/friend-requests/:id`

Accepte une demande d'ami reçue par l'utilisateur connecté.

**Path parameters**

| Champ | Type | Description |
| --- | --- | --- |
| `id` | UUID v4 | Identifiant de la demande d'ami |

**Request body :** aucun.

**Response - 200 OK**

```
{
  "id": "95968c41-dcee-42e4-9251-5d760a62935e",
  "requesterId": "90ac7969-f128-4a4b-8b29-79f75853cfbd",
  "receiverId": "0203a552-87d5-4418-bb09-32efea1d6eaf",
  "status": "ACCEPTED",
  "createdAt": "2026-12-13T14:00:00.000Z",
  "updatedAt": "2026-12-13T14:30:00.000Z"
}
```

**Particularités**

- Seul le destinataire peut accepter la demande.
- La demande doit avoir le statut `PENDING`.
- Son statut passe à `ACCEPTED`.
- La date `updatedAt` est automatiquement actualisée.
- La demande n'apparaît plus dans `GET /api/friend-requests`.
- Les deux utilisateurs apparaissent dans leurs listes d'amis respectives.
- L'événement `friendRequestChanged` est envoyé aux deux utilisateurs.
- Une notification `FRIEND_ACCEPTED` est créée pour l'expéditeur initial de la demande.
- Les deux utilisateurs peuvent s'envoyer des messages privés.

**Erreurs possibles**

| HTTP | Code | Description |
| --- | --- | --- |
| 400 | FRIEND_REQUEST_ID_INVALID | UUID de la demande invalide |
| 403 | FRIEND_REQUEST_FORBIDDEN | Action non autorisée sur cette demande |
| 404 | FRIEND_REQUEST_NOT_FOUND | Demande d’ami introuvable |
| 409 | FRIEND_REQUEST_NOT_PENDING | La demande n’est pas en attente |
| 409 | FRIEND_REQUEST_NO_LONGER_PENDING | La demande a été modifiée ou supprimée entre-temps |

## 4. Refuser ou annuler une demande d'ami

DELETE `/api/friend-requests/:id`

Supprime une demande d'ami en attente.

**Path parameters**

| Champ | Type | Description |
| --- | --- | --- |
| `id` | UUID v4 | Identifiant de la demande d'ami |

**Request body :** aucun.

**Response - 204 No Content**

Aucun contenu retourné.

**Particularités**

- Si l'utilisateur connecté est l'expéditeur, l'action correspond à une annulation.
- Si l'utilisateur connecté est le destinataire, l'action correspond à un refus.
- Les deux actions utilisent le même endpoint.
- Seuls les deux utilisateurs concernés peuvent supprimer la demande.
- La demande doit avoir le statut `PENDING`.
- La demande est définitivement supprimée de la base de données.
- Une nouvelle demande pourra être envoyée ultérieurement.
- L'événement `friendRequestChanged` est envoyé aux deux utilisateurs.
- Aucune notification n'est créée.
- Cet endpoint ne permet pas de supprimer une amitié acceptée.

**Erreurs possibles**

| HTTP | Code | Description |
| --- | --- | --- |
| 400 | FRIEND_REQUEST_ID_INVALID | UUID de la demande invalide |
| 403 | FRIEND_REQUEST_FORBIDDEN | Action non autorisée sur cette demande |
| 404 | FRIEND_REQUEST_NOT_FOUND | Demande d’ami introuvable |
| 409 | FRIEND_REQUEST_NOT_PENDING | La demande n’est pas en attente |
| 409 | FRIEND_REQUEST_NO_LONGER_PENDING | La demande a été modifiée ou supprimée entre-temps |

## 5. Récupérer la liste d'amis d'un utilisateur

GET `/api/users/:id/friends`

Retourne la liste des amis d'un utilisateur, accompagnée de leur statut en ligne.

**Path parameters**

| Champ | Type | Description |
| --- | --- | --- |
| `id` | UUID v4 | Identifiant de l'utilisateur dont on souhaite récupérer les amis |

**Request body :** aucun.

**Response - 200 OK**

```
[
  {
    "id": "0203a552-87d5-4418-bb09-32efea1d6eaf",
    "username": "Bob",
    "firstname": "Bob",
    "lastname": "Smith",
    "avatar": null,
    "isOnline": true
  },
  {
    "id": "6127c6e0-8524-4d7b-901a-ad445700e0bd",
    "username": "Charlie",
    "firstname": "Charlie",
    "lastname": "Brown",
    "avatar": null,
    "isOnline": false
  }
]
```

**Particularités**

- Il est possible de récupérer sa propre liste d'amis ou celle d'un autre utilisateur.
- Seules les relations ayant le statut `ACCEPTED` sont retournées.
- Les relations sont recherchées dans les deux sens.
- Les amis sont triés par date de création de la relation décroissante.
- Le champ `id` correspond à l'identifiant de l'ami.
- `avatar` peut être `null`.
- `isOnline` indique si l'ami possède au moins une connexion WebSocket active.
- Si l'utilisateur n'a aucun ami, retourne `[]`.

**Erreurs possibles**

| HTTP | Code | Description |
| --- | --- | --- |
| 400 | USER_ID_INVALID | UUID de l’utilisateur invalide |
| 404 | USER_NOT_FOUND | Utilisateur introuvable |

## 6. Supprimer un ami

DELETE `/api/friends/:userId`

Supprime une amitié existante entre l'utilisateur connecté et l'utilisateur indiqué.

**Path parameters**

| Champ | Type | Description |
| --- | --- | --- |
| `userId` | UUID v4 | Identifiant de l'ami à supprimer |

**Request body :** aucun.

**Response - 204 No Content**

Aucun contenu retourné.

**Particularités**

- L'identifiant de l'utilisateur connecté est récupéré depuis la session.
- Le paramètre `userId` correspond à l'identifiant de l'ami, et non à l'identifiant de la relation.
- Seules les relations ayant le statut `ACCEPTED` peuvent être supprimées.
- La relation est recherchée dans les deux sens.
- L'amitié est définitivement supprimée de la base de données.
- Les deux utilisateurs disparaissent de leurs listes d'amis respectives.
- Une nouvelle demande d'ami pourra être envoyée ultérieurement.
- L'historique des conversations reste accessible, mais l'envoi de nouveaux messages est interdit tant que les utilisateurs ne sont pas de nouveau amis.
- Aucune notification ni aucun événement WebSocket n'est envoyé lors de la suppression.

**Comportement attendu côté frontend**

Après réception du succès HTTP, actualiser la liste d'amis de l'utilisateur connecté ainsi que les éléments d'interface dépendant de cette amitié.

L'autre utilisateur n'est volontairement pas informé en temps réel de la suppression. Ses données seront actualisées lors d'une prochaine récupération des données REST.

**Erreurs possibles**

| HTTP | Code | Description |
| --- | --- | --- |
| 400 | USER_ID_INVALID | UUID de l’utilisateur invalide |
| 404 | FRIENDSHIP_NOT_FOUND | Relation d’amitié introuvable |

## 7. Actualisation des demandes d'amis en temps réel

**Événement `friendRequestChanged`**

Déclenché lorsqu'une demande d'ami est créée, acceptée, refusée ou annulée.

**Payload**

```
{}
```

**Écoute de l'événement**

```
socket.on('friendRequestChanged', () => {
  // Refresh friend requests and friends
});
```

**Particularités**

- L'événement est envoyé aux deux utilisateurs concernés.
- Tous leurs onglets et appareils connectés reçoivent l'événement.
- Le payload est vide.
- L'événement ne précise pas quelle demande a été modifiée ni la nature de la modification.
- La suppression d'une amitié acceptée ne déclenche pas cet événement.

**Comportement attendu côté frontend**

À la réception de `friendRequestChanged`, actualiser les demandes d'amis via :

`GET /api/friend-requests`

L'événement pouvant également correspondre à l'acceptation d'une demande, actualiser la liste d'amis de l'utilisateur connecté via :

`GET /api/users/:id/friends`

Cette actualisation permet notamment de récupérer le statut en ligne des nouveaux amis.

Après une reconnexion WebSocket, resynchroniser les demandes d'amis et la liste d'amis via les endpoints REST.

## 8. Statut en ligne des amis

**État initial - REST**

`GET /api/users/:id/friends`

Chaque ami retourné par cet endpoint possède un champ `isOnline` :

| Champ | Type | Description |
| --- | --- | --- |
| `isOnline` | boolean | Indique si l'utilisateur possède au moins une connexion WebSocket active |

Exemple partiel d'un objet ami :

```
{
  "id": "0203a552-87d5-4418-bb09-32efea1d6eaf",
  "username": "Bob",
  "isOnline": true
}
```

**Événement `presenceChanged`**

Déclenché lorsqu'un ami passe en ligne ou hors ligne.

**Payload**

```
{
  "userId": "0203a552-87d5-4418-bb09-32efea1d6eaf",
  "isOnline": true
}
```

| Champ | Type | Description |
| --- | --- | --- |
| `userId` | UUID v4 | Identifiant de l'utilisateur concerné |
| `isOnline` | boolean | Nouveau statut |

**Écoute de l'événement**

```
socket.on('presenceChanged', ({ userId, isOnline }) => {
  console.log(userId, isOnline);
});
```

**Particularités**

- L'événement est envoyé uniquement aux amis acceptés de l'utilisateur concerné.
- Un utilisateur est considéré en ligne dès sa première connexion WebSocket.
- L'ouverture d'un onglet ou la connexion d'un appareil supplémentaire ne déclenche pas de nouvel événement si l'utilisateur est déjà en ligne.
- L'utilisateur passe hors ligne uniquement lorsque sa dernière connexion WebSocket est fermée.
- L'acceptation ou la suppression d'une amitié ne déclenche pas directement d'événement `presenceChanged`.

**Comportement attendu côté frontend**

- Récupérer l'état initial via l'endpoint REST.
- Écouter `presenceChanged` pour actualiser les statuts en temps réel.
- Identifier l'ami concerné grâce à `userId`.
- Mettre à jour son indicateur visuel sans recharger toute la liste.
- Partager l'état de présence entre les différentes parties de l'application qui l'utilisent.
- Après une reconnexion WebSocket, resynchroniser les statuts via l'endpoint REST des amis.

**Consultation de la liste d'amis d'un autre utilisateur**

L'endpoint `GET /api/users/:id/friends` retourne également le statut en ligne des amis lorsqu'il est utilisé pour consulter la liste d'amis d'un autre utilisateur.

Cependant, les événements `presenceChanged` sont uniquement envoyés aux amis directs de l'utilisateur dont le statut change.

Les statuts affichés dans la liste d'amis d'un autre utilisateur ne sont donc pas nécessairement actualisés en temps réel. Une nouvelle requête REST permet de récupérer leur état actuel.

L'affichage du statut en ligne dans les conversations est détaillé dans la section Messagerie.

# Animaux

Le module Animaux permet de créer, consulter, modifier et supprimer des profils d'animaux, ainsi que de gérer leurs avatars et leurs galeries photos.

Tous les endpoints nécessitent une session authentifiée. La consultation des profils et des galeries est accessible à tous les utilisateurs authentifiés. Seul le propriétaire d'un animal peut modifier ou supprimer son profil et gérer ses images.

**Espèces autorisées**

Les valeurs possibles du champ `species` sont définies par l'enum `Species` :

| Valeur | Espèce |
| --- | --- |
| `DOG` | Chien |
| `CAT` | Chat |
| `BUNNY` | Lapin |
| `HAMSTER` | Hamster |
| `GUINEAPIG` | Cochon d'Inde |
| `MOUSE` | Souris |
| `RAT` | Rat |
| `FISH` | Poisson |
| `LIZARD` | Lézard |
| `SNAKE` | Serpent |
| `TURTLE` | Tortue |
| `BIRD` | Oiseau |
| `OTHER` | Autre |

## 1. Créer un animal

POST `/api/pets`

Crée un profil d'animal associé à l'utilisateur connecté.

**Request body**

```
{
  "name": "Milo",
  "species": "CAT",
  "race": "Européen",
  "birthDate": "2022-06-15",
  "bio": "Adore dormir au soleil."
}
```

| Champ | Type | Obligatoire | Contraintes |
| --- | --- | --- | --- |
| `name` | string | Oui | Non vide, maximum 30 caractères |
| `species` | Species | Oui | Valeur de l'enum Species |
| `race` | string ou null | Non | Maximum 50 caractères |
| `birthDate` | string ou null | Non | YYYY-MM-DD, date non future |
| `bio` | string ou null | Non | Maximum 300 caractères |

**Response - 201 Created**

```
{
  "id": "b5d8a2c1-4e63-4f90-8a12-7c3e6d9b2051",
  "name": "Milo",
  "species": "CAT",
  "race": "Européen",
  "birthDate": "2022-06-15T00:00:00.000Z",
  "bio": "Adore dormir au soleil.",
  "avatar": null,
  "createdAt": "2026-12-01T10:30:00.000Z",
  "owner": {
    "id": "90ac7969-f128-4a4b-8b29-79f75853cfbd",
    "username": "Alice",
    "avatar": null
  }
}
```

**Particularités**

- Le propriétaire est automatiquement déterminé à partir de la session.
- Les champs `race`, `birthDate`, `bio` et `avatar` peuvent être `null`.
- L'avatar est ajouté séparément via l'endpoint dédié.

**Erreurs possibles**

| HTTP | Code | Description |
| --- | --- | --- |
| 400 | PET_NAME_INVALID_TYPE | Le nom doit être une chaîne de caractères |
| 400 | PET_NAME_REQUIRED | Le nom est absent ou vide |
| 400 | PET_NAME_TOO_LONG | Le nom dépasse 30 caractères |
| 400 | SPECIES_INVALID | Espèce absente ou inconnue |
| 400 | RACE_INVALID_TYPE | La race doit être une chaîne de caractères ou null |
| 400 | RACE_TOO_LONG | La race dépasse 50 caractères |
| 400 | BIRTHDATE_INVALID_FORMAT | Format invalide pour la date de naissance |
| 400 | BIRTHDATE_IN_FUTURE | Date de naissance dans le futur |
| 400 | BIO_INVALID_TYPE | La biographie doit être une chaîne de caractères ou null |
| 400 | BIO_TOO_LONG | La biographie dépasse 300 caractères |

## 2. Récupérer le profil d'un animal

GET `/api/pets/:id`

Retourne les informations d'un animal à partir de son identifiant.

**Path parameters**

| Champ | Type | Description |
| --- | --- | --- |
| `id` | UUID | Identifiant de l'animal |

**Request body :** aucun.

**Response - 200 OK**

Retourne un objet animal selon la même structure que la réponse de `POST /api/pets`.

**Erreurs possibles**

| HTTP | Code | Description |
| --- | --- | --- |
| 400 | ID_INVALID_FORMAT | L'identifiant n'est pas un UUID valide |
| 404 | PET_NOT_FOUND | Animal introuvable |

## 3. Récupérer mes animaux

GET `/api/users/me/pets`

Retourne la liste des animaux appartenant à l'utilisateur connecté.

**Request body :** aucun.

**Response - 200 OK**

Retourne un tableau d'objets animaux selon la structure définie dans la section 1.

**Particularités**

- Les animaux sont triés par date de création croissante.
- La liste n'est pas paginée.
- Si l'utilisateur ne possède aucun animal, retourne `[]`.

**Erreurs possibles**

Aucune erreur personnalisée supplémentaire.

## 4. Récupérer les animaux d'un utilisateur

GET `/api/users/:id/pets`

Retourne la liste des animaux appartenant à un utilisateur donné.

**Path parameters**

| Champ | Type | Description |
| --- | --- | --- |
| `id` | UUID | Identifiant de l'utilisateur |

**Request body :** aucun.

**Response - 200 OK**

Retourne un tableau d'objets animaux selon la structure définie dans la section 1.

**Particularités**

- L'existence de l'utilisateur est vérifiée.
- Les animaux sont triés par date de création croissante.
- La liste n'est pas paginée.
- Si l'utilisateur ne possède aucun animal, retourne `[]`.
- Aucune relation d'amitié n'est nécessaire.

**Erreurs possibles**

| HTTP | Code | Description |
| --- | --- | --- |
| 400 | ID_INVALID_FORMAT | L'identifiant n'est pas un UUID valide |
| 404 | USER_NOT_FOUND | Utilisateur introuvable |

## 5. Modifier un animal

PATCH `/api/pets/:id`

Modifie les informations d'un animal appartenant à l'utilisateur connecté.

**Path parameters**

| Champ | Type | Description |
| --- | --- | --- |
| `id` | UUID | Identifiant de l'animal |

**Request body**

```
{
  "name": "Milo",
  "bio": "Adore dormir au soleil et jouer."
}
```

| Champ | Type | Obligatoire | Contraintes |
| --- | --- | --- | --- |
| `name` | string | Non | Non vide, maximum 30 caractères |
| `species` | Species | Non | Valeur de l'enum Species |
| `race` | string ou null | Non | Maximum 50 caractères |
| `birthDate` | string ou null | Non | YYYY-MM-DD, date non future |
| `bio` | string ou null | Non | Maximum 300 caractères |

**Response - 200 OK**

Retourne l'objet animal actualisé selon la structure définie dans la section 1.

**Particularités**

- Seul le propriétaire peut modifier l'animal.
- Seuls les champs transmis sont modifiés.
- Les champs `race`, `birthDate` et `bio` peuvent être réinitialisés à `null`.
- La date de naissance peut être modifiée plusieurs fois.
- L'avatar est modifié via l'endpoint dédié.

**Erreurs possibles**

| HTTP | Code | Description |
| --- | --- | --- |
| 400 | ID_INVALID_FORMAT | L'identifiant n'est pas un UUID valide |
| 400 | PET_NAME_INVALID_TYPE | Le nom doit être une chaîne de caractères |
| 400 | PET_NAME_REQUIRED | Le nom ne peut pas être vide |
| 400 | PET_NAME_TOO_LONG | Le nom dépasse 30 caractères |
| 400 | SPECIES_INVALID | Espèce invalide |
| 400 | RACE_INVALID_TYPE | La race doit être une chaîne de caractères ou null |
| 400 | RACE_TOO_LONG | La race dépasse 50 caractères |
| 400 | BIRTHDATE_INVALID_FORMAT | Format invalide pour la date de naissance |
| 400 | BIRTHDATE_IN_FUTURE | Date de naissance dans le futur |
| 400 | BIO_INVALID_TYPE | La biographie doit être une chaîne de caractères ou null |
| 400 | BIO_TOO_LONG | La biographie dépasse 300 caractères |
| 403 | PET_NOT_OWNER | L'animal n'appartient pas à l'utilisateur connecté |
| 404 | PET_NOT_FOUND | Animal introuvable |

## 6. Ajouter ou remplacer l'avatar d'un animal

POST `/api/pets/:id/avatar`

Enregistre une nouvelle photo de profil pour un animal.

**Path parameters**

| Champ | Type | Description |
| --- | --- | --- |
| `id` | UUID | Identifiant de l'animal |

**Content-Type :** `multipart/form-data`

**Request body**

| Champ | Type | Obligatoire | Contraintes |
| --- | --- | --- | --- |
| `avatar` | file | Oui | Un seul fichier, maximum 10 Mio |

**Response - 200 OK**

Retourne l'objet animal actualisé avec la nouvelle valeur du champ `avatar`, selon la structure définie dans la section 1.

**Particularités**

- Seul le propriétaire peut modifier l'avatar.
- Le filtre d'upload accepte les types MIME commençant par `image/`, à l'exception du SVG.
- Aucun champ supplémentaire n'est autorisé.
- L'image est redimensionnée à 512 × 512 pixels avec le mode `cover`.
- Si un avatar existe déjà, il est remplacé et l'ancien fichier est supprimé après la mise à jour en base de données.
- En cas d'échec de la mise à jour en base de données, le nouveau fichier est supprimé.

**Erreurs possibles**

| HTTP | Code | Description |
| --- | --- | --- |
| 400 | ID_INVALID_FORMAT | L'identifiant n'est pas un UUID valide |
| 400 | FILE_REQUIRED | Aucun fichier transmis dans le champ avatar |
| 400 | INVALID_FILE_TYPE | Type de fichier non autorisé |
| 400 | INVALID_UPLOAD | Mauvais nom de champ, plusieurs fichiers ou champs supplémentaires |
| 403 | PET_NOT_OWNER | L'animal n'appartient pas à l'utilisateur connecté |
| 404 | PET_NOT_FOUND | Animal introuvable |
| 413 | FILE_TOO_LARGE | Le fichier dépasse 10 Mio |

## 7. Supprimer l'avatar d'un animal

DELETE `/api/pets/:id/avatar`

Supprime la photo de profil d'un animal.

**Path parameters**

| Champ | Type | Description |
| --- | --- | --- |
| `id` | UUID | Identifiant de l'animal |

**Request body :** aucun.

**Response - 204 No Content**

Aucun contenu retourné.

**Particularités**

- Seul le propriétaire peut supprimer l'avatar.
- Le champ `avatar` est réinitialisé à `null`.
- Le fichier correspondant est supprimé du stockage.
- Si l'animal ne possède aucun avatar, l'endpoint retourne également un succès.

**Erreurs possibles**

| HTTP | Code | Description |
| --- | --- | --- |
| 400 | ID_INVALID_FORMAT | L'identifiant n'est pas un UUID valide |
| 403 | PET_NOT_OWNER | L'animal n'appartient pas à l'utilisateur connecté |
| 404 | PET_NOT_FOUND | Animal introuvable |

## 8. Ajouter une photo à la galerie

POST `/api/pets/:id/photos`

Ajoute une photo à la galerie d'un animal.

**Path parameters**

| Champ | Type | Description |
| --- | --- | --- |
| `id` | UUID | Identifiant de l'animal |

**Content-Type :** `multipart/form-data`

**Request body**

| Champ | Type | Obligatoire | Contraintes |
| --- | --- | --- | --- |
| `photo` | file | Oui | Un seul fichier, maximum 10 Mio |

**Response - 201 Created**

Retourne un objet contenant les champs suivants :

| Champ | Type | Description |
| --- | --- | --- |
| `id` | UUID | Identifiant de la photo |
| `image` | string | Chemin de l'image enregistrée |
| `createdAt` | string | Date de création au format ISO 8601 |

**Particularités**

- Seul le propriétaire peut ajouter des photos.
- La limite est fixée à 28 photos par animal, hors avatar.
- Le filtre d'upload accepte les types MIME commençant par `image/`, à l'exception du SVG.
- Aucun champ supplémentaire n'est autorisé.
- L'image est redimensionnée pour tenir dans des dimensions maximales de 1080 × 1080 pixels, en conservant ses proportions et sans agrandissement.
- En cas d'échec de la création en base de données, le fichier enregistré est supprimé.
- La réponse ne contient pas les informations relatives aux likes.

**Erreurs possibles**

| HTTP | Code | Description |
| --- | --- | --- |
| 400 | ID_INVALID_FORMAT | L'identifiant n'est pas un UUID valide |
| 400 | FILE_REQUIRED | Aucun fichier transmis dans le champ photo |
| 400 | INVALID_FILE_TYPE | Type de fichier non autorisé |
| 400 | INVALID_UPLOAD | Mauvais nom de champ, plusieurs fichiers ou champs supplémentaires |
| 400 | PHOTO_LIMIT_REACHED | Limite de 28 photos atteinte |
| 403 | PET_NOT_OWNER | L'animal n'appartient pas à l'utilisateur connecté |
| 404 | PET_NOT_FOUND | Animal introuvable |
| 413 | FILE_TOO_LARGE | Le fichier dépasse 10 Mio |

## 9. Récupérer la galerie d'un animal

GET `/api/pets/:id/photos`

Retourne les photos de la galerie d'un animal ainsi que leurs informations relatives aux likes.

**Path parameters**

| Champ | Type | Description |
| --- | --- | --- |
| `id` | UUID | Identifiant de l'animal |

**Request body :** aucun.

**Response - 200 OK**

Retourne un tableau d'objets contenant les champs suivants :

| Champ | Type | Description |
| --- | --- | --- |
| `id` | UUID | Identifiant de la photo |
| `image` | string | Chemin de l'image enregistrée |
| `createdAt` | string | Date de création au format ISO 8601 |
| `likeCount` | integer | Nombre total de likes |
| `likedByMe` | boolean | Indique si l'utilisateur connecté a liké la photo |

**Particularités**

- Les photos sont triées par date de création décroissante, de la plus récente à la plus ancienne.
- La galerie n'est pas paginée.
- Si la galerie est vide, retourne `[]`.
- L'avatar de l'animal ne fait pas partie de la galerie.
- Aucune relation d'amitié avec le propriétaire n'est nécessaire.

La gestion des likes est détaillée dans la section Likes.

**Erreurs possibles**

| HTTP | Code | Description |
| --- | --- | --- |
| 400 | ID_INVALID_FORMAT | L'identifiant n'est pas un UUID valide |
| 404 | PET_NOT_FOUND | Animal introuvable |

## 10. Supprimer une photo de la galerie

DELETE `/api/pets/:id/photos/:photoId`

Supprime une photo de la galerie d'un animal.

**Path parameters**

| Champ | Type | Description |
| --- | --- | --- |
| `id` | UUID | Identifiant de l'animal |
| `photoId` | UUID | Identifiant de la photo |

**Request body :** aucun.

**Response - 204 No Content**

Aucun contenu retourné.

**Particularités**

- Seul le propriétaire de l'animal peut supprimer la photo.
- La photo doit appartenir à l'animal indiqué dans l'URL.
- Le fichier correspondant est supprimé du stockage après la suppression en base de données.
- Les likes et notifications associés à la photo sont supprimés en cascade.

**Erreurs possibles**

| HTTP | Code | Description |
| --- | --- | --- |
| 400 | ID_INVALID_FORMAT | L'identifiant de l'animal ou de la photo n'est pas un UUID valide |
| 403 | PET_NOT_OWNER | L'animal n'appartient pas à l'utilisateur connecté |
| 404 | PET_NOT_FOUND | Animal introuvable |
| 404 | PHOTO_NOT_FOUND | La photo n'existe pas ou n'appartient pas à l'animal indiqué |

## 11. Supprimer un animal

DELETE `/api/pets/:id`

Supprime définitivement le profil d'un animal.

**Path parameters**

| Champ | Type | Description |
| --- | --- | --- |
| `id` | UUID | Identifiant de l'animal |

**Request body :** aucun.

**Response - 204 No Content**

Aucun contenu retourné.

**Particularités**

- Seul le propriétaire peut supprimer l'animal.
- Les photos de sa galerie, leurs likes et leurs notifications associées sont supprimés en cascade.
- Le répertoire de stockage de l'animal, contenant son avatar et ses photos, est supprimé.
- Les associations entre l'animal et les publications sont supprimées, sans supprimer les publications elles-mêmes.

**Erreurs possibles**

| HTTP | Code | Description |
| --- | --- | --- |
| 400 | ID_INVALID_FORMAT | L'identifiant n'est pas un UUID valide |
| 403 | PET_NOT_OWNER | L'animal n'appartient pas à l'utilisateur connecté |
| 404 | PET_NOT_FOUND | Animal introuvable |

# Publications

Le module Publications permet de créer, consulter et supprimer des publications, ainsi que de récupérer un fil d'actualité personnalisé.

Tous les endpoints nécessitent une session authentifiée.

Une publication peut contenir du texte, une image ou les deux. Seul son auteur peut la supprimer. L'API actuelle ne permet pas de modifier une publication existante ni d'y associer des animaux.

La gestion des commentaires et des likes est détaillée dans les sections correspondantes.

## 1. Créer une publication

POST `/api/posts`

Crée une publication associée à l'utilisateur connecté.

**Content-Type :** `multipart/form-data`

**Request body**

| Champ | Type | Obligatoire | Contraintes |
| --- | --- | --- | --- |
| `content` | string | Non | Maximum 2000 caractères |
| `image` | file | Non | Un seul fichier, maximum 10 Mio |

Au moins un contenu textuel non vide ou une image doit être transmis.

**Response - 201 Created**

```
{
  "id": "a7c2e891-4b36-4f12-9d85-6e3a7b2c1094",
  "content": "Milo profite du soleil !",
  "createdAt": "2026-12-01T10:30:00.000Z",
  "author": {
    "id": "90ac7969-f128-4a4b-8b29-79f75853cfbd",
    "username": "Alice",
    "avatar": null
  },
  "image": null,
  "imageWidth": null,
  "imageHeight": null,
  "likeCount": 0,
  "commentCount": 0,
  "likedByMe": false
}
```

**Particularités**

- L'auteur est automatiquement déterminé à partir de la session.
- Les espaces en début et fin du contenu textuel sont supprimés.
- Si le contenu textuel est absent ou vide après suppression des espaces, `content` vaut `null`.
- Une seule image est autorisée par publication.
- Le filtre d'upload accepte les types MIME commençant par `image/`, à l'exception du SVG.
- L'image est redimensionnée pour tenir dans des dimensions maximales de 1080 × 1080 pixels, en conservant ses proportions et sans agrandissement.
- Les dimensions de l'image après traitement sont enregistrées en base de données.
- En l'absence d'image, `image`, `imageWidth` et `imageHeight` valent `null`.
- En cas d'échec de la création en base de données après l'enregistrement de l'image, le répertoire de stockage de la publication est supprimé.

**Erreurs possibles**

| HTTP | Code | Description |
| --- | --- | --- |
| 400 | CONTENT_INVALID_TYPE | Le contenu doit être une chaîne de caractères |
| 400 | CONTENT_TOO_LONG | Le contenu dépasse 2000 caractères |
| 400 | POST_EMPTY | La publication ne contient ni texte ni image |
| 400 | INVALID_FILE_TYPE | Type de fichier non autorisé |
| 400 | INVALID_UPLOAD | Mauvais nom de champ, plusieurs fichiers ou champs supplémentaires |
| 413 | FILE_TOO_LARGE | Le fichier dépasse 10 Mio |

## 2. Récupérer le fil d'actualité

GET `/api/posts`

Retourne les publications de l'utilisateur connecté et de ses amis.

**Query parameters**

| Champ | Type | Obligatoire | Description |
| --- | --- | --- | --- |
| `cursor` | UUID v4 | Non | Identifiant de la dernière publication de la page précédente |

**Request body :** aucun.

**Response - 200 OK**

```
{
  "posts": [
    {
      "id": "a7c2e891-4b36-4f12-9d85-6e3a7b2c1094",
      "content": "Milo profite du soleil !",
      "createdAt": "2026-12-01T10:30:00.000Z",
      "author": {
        "id": "90ac7969-f128-4a4b-8b29-79f75853cfbd",
        "username": "Alice",
        "avatar": null
      },
      "image": null,
      "imageWidth": null,
      "imageHeight": null,
      "likeCount": 5,
      "commentCount": 2,
      "likedByMe": false
    }
  ],
  "nextCursor": null,
  "hasMore": false
}
```

**Particularités**

- Seules les publications de l'utilisateur connecté et de ses amis dont la relation d'amitié est au statut `ACCEPTED` sont incluses.
- Les publications sont triées par date de création décroissante, puis par identifiant décroissant.
- Chaque page contient au maximum 20 publications.
- Sans `cursor`, la première page est retournée.
- Le curseur doit correspondre à une publication appartenant au périmètre du fil d'actualité.
- `hasMore` indique si une page supplémentaire est disponible.
- `nextCursor` contient l'identifiant de la dernière publication retournée lorsqu'une page supplémentaire est disponible. Sinon, il vaut `null`.
- `likeCount` et `commentCount` représentent les nombres totaux de likes et de commentaires.
- `likedByMe` indique si l'utilisateur connecté a liké la publication.

Si aucune publication n'est disponible, la réponse est :

```
{
  "posts": [],
  "nextCursor": null,
  "hasMore": false
}
```

**Erreurs possibles**

| HTTP | Code | Description |
| --- | --- | --- |
| 400 | CURSOR_INVALID | Le curseur est mal formaté, inexistant ou ne correspond pas à une publication du fil d'actualité |

## 3. Récupérer une publication

GET `/api/posts/:id`

Retourne une publication à partir de son identifiant.

**Path parameters**

| Champ | Type | Description |
| --- | --- | --- |
| `id` | UUID | Identifiant de la publication |

**Request body :** aucun.

**Response - 200 OK**

Retourne un objet publication selon la structure définie dans la section 1, avec les compteurs de likes et de commentaires actualisés.

**Particularités**

- Aucune relation d'amitié avec l'auteur n'est nécessaire.
- Le champ `likedByMe` est calculé en fonction de l'utilisateur connecté.
- Les commentaires eux-mêmes ne sont pas inclus dans la réponse. Ils sont accessibles via `GET /api/posts/:id/comments`.

**Erreurs possibles**

| HTTP | Code | Description |
| --- | --- | --- |
| 400 | ID_INVALID_FORMAT | L'identifiant n'est pas un UUID valide |
| 404 | POST_NOT_FOUND | Publication introuvable |

## 4. Récupérer les publications d'un utilisateur

GET `/api/users/:id/posts`

Retourne la liste paginée des publications d'un utilisateur donné.

**Path parameters**

| Champ | Type | Description |
| --- | --- | --- |
| `id` | UUID | Identifiant de l'utilisateur |

**Query parameters**

| Champ | Type | Obligatoire | Description |
| --- | --- | --- | --- |
| `cursor` | UUID v4 | Non | Identifiant de la dernière publication de la page précédente |

**Request body :** aucun.

**Response - 200 OK**

Retourne un objet selon la même structure que la réponse de `GET /api/posts` :

- `posts` : tableau de publications.
- `nextCursor` : identifiant de pagination ou `null`.
- `hasMore` : indique si une page supplémentaire est disponible.

**Particularités**

- L'existence de l'utilisateur est vérifiée.
- Aucune relation d'amitié avec l'auteur n'est nécessaire.
- Les publications sont triées par date de création décroissante, puis par identifiant décroissant.
- Chaque page contient au maximum 20 publications.
- Le curseur doit correspondre à une publication de l'utilisateur indiqué dans l'URL.
- Si aucune publication n'est disponible, `posts` contient un tableau vide, `nextCursor` vaut `null` et `hasMore` vaut `false`.

**Erreurs possibles**

| HTTP | Code | Description |
| --- | --- | --- |
| 400 | ID_INVALID_FORMAT | L'identifiant n'est pas un UUID valide |
| 400 | CURSOR_INVALID | Le curseur est mal formaté, inexistant ou ne correspond pas à une publication de l'utilisateur indiqué |
| 404 | USER_NOT_FOUND | Utilisateur introuvable |

## 5. Supprimer une publication

DELETE `/api/posts/:id`

Supprime définitivement une publication.

**Path parameters**

| Champ | Type | Description |
| --- | --- | --- |
| `id` | UUID | Identifiant de la publication |

**Request body :** aucun.

**Response - 204 No Content**

Aucun contenu retourné.

**Particularités**

- Seul l'auteur de la publication peut la supprimer.
- Les images, commentaires, likes et notifications associés sont supprimés en cascade en base de données.
- Le répertoire de stockage de la publication est supprimé après la suppression en base de données.

**Erreurs possibles**

| HTTP | Code | Description |
| --- | --- | --- |
| 400 | ID_INVALID_FORMAT | L'identifiant n'est pas un UUID valide |
| 403 | POST_NOT_OWNER | La publication n'appartient pas à l'utilisateur connecté |
| 404 | POST_NOT_FOUND | Publication introuvable |

# Commentaires

Le module Commentaires permet d'ajouter, consulter et supprimer les commentaires associés aux publications.

Tous les endpoints nécessitent une session authentifiée. Aucune relation d'amitié avec l'auteur de la publication n'est nécessaire pour consulter ou ajouter un commentaire. L'API actuelle ne permet pas de modifier un commentaire existant.

Seul l'auteur d'un commentaire peut le supprimer.

## 1. Ajouter un commentaire

POST `/api/posts/:id/comments`

Ajoute un commentaire à une publication existante.

**Path parameters**

| Champ | Type | Description |
| --- | --- | --- |
| `id` | UUID | Identifiant de la publication |

**Request body**

```
{
  "content": "Il est adorable !"
}
```

| Champ | Type | Obligatoire | Contraintes |
| --- | --- | --- | --- |
| `content` | string | Oui | Non vide, maximum 500 caractères |

**Response - 201 Created**

```
{
  "id": "d4e8a921-6b35-4c12-9f87-2a3b5c6d7091",
  "content": "Il est adorable !",
  "createdAt": "2026-12-01T11:30:00.000Z",
  "author": {
    "id": "0203a552-87d5-4418-bb09-32efea1d6eaf",
    "username": "Bob",
    "avatar": null
  }
}
```

**Particularités**

- L'auteur du commentaire est automatiquement déterminé à partir de la session.
- Les espaces en début et fin du contenu sont supprimés.
- Un commentaire contenant uniquement des espaces est considéré comme vide.
- Il est possible de commenter ses propres publications.
- Une notification de type `COMMENT` est générée pour l'auteur de la publication, sauf s'il s'agit de l'auteur du commentaire lui-même.
- La notification contient les identifiants `postId` et `commentId`.

**Erreurs possibles**

| HTTP | Code | Description |
| --- | --- | --- |
| 400 | ID_INVALID_FORMAT | L'identifiant n'est pas un UUID valide |
| 400 | COMMENT_EMPTY | Le commentaire est absent ou vide |
| 400 | CONTENT_INVALID_TYPE | Le contenu doit être une chaîne de caractères |
| 400 | CONTENT_TOO_LONG | Le contenu dépasse 500 caractères |
| 404 | POST_NOT_FOUND | Publication introuvable |

## 2. Récupérer les commentaires d'une publication

GET `/api/posts/:id/comments`

Retourne la liste paginée des commentaires associés à une publication.

**Path parameters**

| Champ | Type | Description |
| --- | --- | --- |
| `id` | UUID | Identifiant de la publication |

**Query parameters**

| Champ | Type | Obligatoire | Description |
| --- | --- | --- | --- |
| `cursor` | UUID v4 | Non | Identifiant du dernier commentaire de la page précédente |

**Request body :** aucun.

**Response - 200 OK**

```
{
  "comments": [
    {
      "id": "d4e8a921-6b35-4c12-9f87-2a3b5c6d7091",
      "content": "Il est adorable !",
      "createdAt": "2026-12-01T11:30:00.000Z",
      "author": {
        "id": "0203a552-87d5-4418-bb09-32efea1d6eaf",
        "username": "Bob",
        "avatar": null
      }
    }
  ],
  "nextCursor": null,
  "hasMore": false
}
```

**Particularités**

- L'existence de la publication est vérifiée.
- Les commentaires sont triés par date de création croissante, puis par identifiant croissant.
- Chaque page contient au maximum 20 commentaires.
- Sans `cursor`, la première page est retournée.
- Le curseur doit correspondre à un commentaire appartenant à la publication indiquée.
- `hasMore` indique si une page supplémentaire est disponible.
- `nextCursor` contient l'identifiant du dernier commentaire retourné lorsqu'une page supplémentaire est disponible. Sinon, il vaut `null`.

Si la publication ne possède aucun commentaire, la réponse est :

```
{
  "comments": [],
  "nextCursor": null,
  "hasMore": false
}
```

**Erreurs possibles**

| HTTP | Code | Description |
| --- | --- | --- |
| 400 | ID_INVALID_FORMAT | L'identifiant n'est pas un UUID valide |
| 400 | CURSOR_INVALID | Le curseur est mal formaté, inexistant ou ne correspond pas à un commentaire de la publication |
| 404 | POST_NOT_FOUND | Publication introuvable |

## 3. Supprimer un commentaire

DELETE `/api/posts/:id/comments/:commentId`

Supprime définitivement un commentaire associé à une publication.

**Path parameters**

| Champ | Type | Description |
| --- | --- | --- |
| `id` | UUID | Identifiant de la publication |
| `commentId` | UUID | Identifiant du commentaire |

**Request body :** aucun.

**Response - 204 No Content**

Aucun contenu retourné.

**Particularités**

- Le commentaire doit appartenir à la publication indiquée dans l'URL.
- Seul l'auteur du commentaire peut le supprimer.
- L'auteur de la publication ne peut pas supprimer les commentaires écrits par d'autres utilisateurs.
- Les notifications associées au commentaire sont supprimées en cascade.

**Erreurs possibles**

| HTTP | Code | Description |
| --- | --- | --- |
| 400 | ID_INVALID_FORMAT | L'identifiant de la publication ou du commentaire n'est pas un UUID valide |
| 403 | COMMENT_NOT_OWNER | L'utilisateur connecté n'est pas l'auteur du commentaire |
| 404 | POST_NOT_FOUND | Publication introuvable |
| 404 | COMMENT_NOT_FOUND | Le commentaire n'existe pas ou n'appartient pas à la publication indiquée |

# Likes

Le module Likes permet d'ajouter et de retirer des likes sur les publications et les photos des galeries d'animaux.

Tous les endpoints nécessitent une session authentifiée. Aucune relation d'amitié avec l'auteur de la publication ou le propriétaire de l'animal n'est nécessaire.

Un utilisateur peut liker ses propres publications et les photos de ses propres animaux.

**Structure commune des réponses**

Les endpoints d'ajout et de retrait d'un like retournent la structure suivante :

| Champ | Type | Description |
| --- | --- | --- |
| `liked` | boolean | État du like de l'utilisateur connecté après l'action |
| `likeCount` | integer | Nombre total de likes après l'action |

## 1. Liker une publication

POST `/api/posts/:id/like`

Ajoute un like à une publication pour l'utilisateur connecté.

**Path parameters**

| Champ | Type | Description |
| --- | --- | --- |
| `id` | UUID | Identifiant de la publication |

**Request body :** aucun.

**Response - 200 OK**

```
{
  "liked": true,
  "likeCount": 5
}
```

**Particularités**

- Un utilisateur ne peut liker qu'une seule fois une même publication.
- Si la publication est déjà likée par l'utilisateur connecté, aucun nouveau like n'est créé.
- Une notification de type `POST_LIKE` est générée pour l'auteur de la publication uniquement lorsqu'un nouveau like est créé.
- La notification contient l'identifiant `postId`.
- Aucune notification n'est générée lorsque l'utilisateur like sa propre publication.

**Erreurs possibles**

| HTTP | Code | Description |
| --- | --- | --- |
| 400 | ID_INVALID_FORMAT | L'identifiant n'est pas un UUID valide |
| 404 | POST_NOT_FOUND | Publication introuvable |

## 2. Retirer le like d'une publication

DELETE `/api/posts/:id/like`

Retire le like de l'utilisateur connecté sur une publication.

**Path parameters**

| Champ | Type | Description |
| --- | --- | --- |
| `id` | UUID | Identifiant de la publication |

**Request body :** aucun.

**Response - 200 OK**

```
{
  "liked": false,
  "likeCount": 4
}
```

**Particularités**

- Seul le like de l'utilisateur connecté est supprimé.
- Si l'utilisateur n'a pas liké la publication, l'endpoint retourne également un succès.
- Aucune notification n'est générée lors du retrait d'un like.
- La notification éventuellement générée lors de l'ajout du like n'est pas supprimée.

**Erreurs possibles**

| HTTP | Code | Description |
| --- | --- | --- |
| 400 | ID_INVALID_FORMAT | L'identifiant n'est pas un UUID valide |
| 404 | POST_NOT_FOUND | Publication introuvable |

## 3. Liker une photo d'animal

POST `/api/pets/:id/photos/:photoId/like`

Ajoute un like à une photo de la galerie d'un animal pour l'utilisateur connecté.

**Path parameters**

| Champ | Type | Description |
| --- | --- | --- |
| `id` | UUID | Identifiant de l'animal |
| `photoId` | UUID | Identifiant de la photo |

**Request body :** aucun.

**Response - 200 OK**

```
{
  "liked": true,
  "likeCount": 3
}
```

**Particularités**

- La photo doit appartenir à l'animal indiqué dans l'URL.
- Un utilisateur ne peut liker qu'une seule fois une même photo.
- Si la photo est déjà likée par l'utilisateur connecté, aucun nouveau like n'est créé.
- Une notification de type `PET_PHOTO_LIKE` est générée pour le propriétaire de l'animal uniquement lorsqu'un nouveau like est créé.
- La notification contient l'identifiant `petPhotoId`.
- Aucune notification n'est générée lorsque l'utilisateur like une photo de son propre animal.

**Erreurs possibles**

| HTTP | Code | Description |
| --- | --- | --- |
| 400 | ID_INVALID_FORMAT | L'identifiant de l'animal ou de la photo n'est pas un UUID valide |
| 404 | PET_NOT_FOUND | Animal introuvable |
| 404 | PHOTO_NOT_FOUND | La photo n'existe pas ou n'appartient pas à l'animal indiqué |

## 4. Retirer le like d'une photo d'animal

DELETE `/api/pets/:id/photos/:photoId/like`

Retire le like de l'utilisateur connecté sur une photo de la galerie d'un animal.

**Path parameters**

| Champ | Type | Description |
| --- | --- | --- |
| `id` | UUID | Identifiant de l'animal |
| `photoId` | UUID | Identifiant de la photo |

**Request body :** aucun.

**Response - 200 OK**

```
{
  "liked": false,
  "likeCount": 2
}
```

**Particularités**

- La photo doit appartenir à l'animal indiqué dans l'URL.
- Seul le like de l'utilisateur connecté est supprimé.
- Si l'utilisateur n'a pas liké la photo, l'endpoint retourne également un succès.
- Aucune notification n'est générée lors du retrait d'un like.
- La notification éventuellement générée lors de l'ajout du like n'est pas supprimée.

**Erreurs possibles**

| HTTP | Code | Description |
| --- | --- | --- |
| 400 | ID_INVALID_FORMAT | L'identifiant de l'animal ou de la photo n'est pas un UUID valide |
| 404 | PET_NOT_FOUND | Animal introuvable |
| 404 | PHOTO_NOT_FOUND | La photo n'existe pas ou n'appartient pas à l'animal indiqué |

## 5. Gestion des likes

**Unicité**

Les likes sont enregistrés dans deux modèles Prisma distincts :

| Modèle | Contrainte d'unicité |
| --- | --- |
| `PostLike` | `authorId`, `postId` |
| `PetPhotoLike` | `authorId`, `petPhotoId` |

Les contraintes d'unicité empêchent la création de plusieurs likes par un même utilisateur sur une même publication ou photo.

L'ajout utilise `createMany` avec `skipDuplicates: true`, tandis que le retrait utilise `deleteMany`.

Les opérations d'ajout et de retrait sont donc idempotentes.

**Récupération de l'état des likes**

Les informations relatives aux likes sont directement intégrées aux réponses des endpoints suivants :

| Endpoint | Champs retournés |
| --- | --- |
| GET `/api/posts` | `likedByMe`, `likeCount` |
| GET `/api/posts/:id` | `likedByMe`, `likeCount` |
| GET `/api/users/:id/posts` | `likedByMe`, `likeCount` |
| GET `/api/pets/:id/photos` | `likedByMe`, `likeCount` |

Le champ `likedByMe` représente l'état du like pour l'utilisateur connecté.

Les endpoints d'ajout et de retrait utilisent quant à eux le champ `liked`, et non `likedByMe`.

Aucun endpoint spécifique ne permet de récupérer la liste des utilisateurs ayant liké une publication ou une photo.

**Notifications**

Une notification est générée uniquement lorsqu'un nouveau like est effectivement enregistré et que son auteur est différent du destinataire.

Si un utilisateur retire son like puis like à nouveau le même contenu, une nouvelle notification est générée.

Les notifications sont transmises via le système décrit dans la section Notifications.

**Suppression en cascade**

La suppression d'une publication ou d'une photo entraîne la suppression de ses likes associés.

La suppression d'un compte utilisateur entraîne également la suppression des likes effectués par cet utilisateur.

Les commentaires, avatars et profils d'animaux ne disposent pas d'un système de likes dédié dans l'API actuelle.

# Images

La gestion des images est centralisée dans le `StorageService`. Ce service assure la validation, le redimensionnement, la conversion, l'enregistrement et la suppression des fichiers.

Les images sont stockées sur le système de fichiers, tandis que leurs chemins d'accès sont enregistrés en base de données.

## 1. Endpoints concernés

| Méthode | Endpoint | Champ |
| --- | --- | --- |
| POST | `/api/users/me/avatar` | `avatar` |
| POST | `/api/pets/:id/avatar` | `avatar` |
| POST | `/api/pets/:id/photos` | `photo` |
| POST | `/api/posts` | `image` |

Tous les endpoints d'upload nécessitent une session authentifiée et utilisent le format `multipart/form-data`.

Les conditions d'accès et les réponses propres à chaque endpoint sont détaillées dans les sections Utilisateurs, Animaux et Publications.

## 2. Validation des fichiers

La validation des images s'effectue en deux étapes.

**Validation à la réception**

Les fichiers sont réceptionnés via Multer, à l'aide de `FileInterceptor` et de la configuration commune `imageUploadOptions`.

Les restrictions suivantes sont appliquées :

- Taille maximale de 10 Mio par fichier (10 485 760 octets).
- Un seul fichier par requête.
- Type MIME commençant par `image/`.
- Format SVG interdit.
- Aucun champ textuel supplémentaire pour les avatars et les photos d'animaux.
- Un champ textuel autorisé pour les publications (`content`).

**Validation du contenu**

Le `StorageService` utilise la bibliothèque Sharp pour analyser les métadonnées du fichier et vérifier son format réel.

| Format | Autorisé |
| --- | --- |
| JPEG | Oui |
| PNG | Oui |
| WebP | Oui |
| TIFF | Oui |
| AVIF (HEIF avec compression AV1) | Oui |
| HEIC (HEIF sans compression AV1) | Non |
| GIF | Non |
| SVG | Non |
| Autres formats | Non |

Un fichier dont le type MIME est accepté peut donc être rejeté lors de l'analyse de son contenu.

Toute erreur survenant pendant l'analyse ou le traitement de l'image entraîne une erreur `INVALID_FILE_TYPE`.

## 3. Traitement des images

Toutes les images sont traitées par Sharp avant leur enregistrement.

Le traitement comprend :

- La correction de l'orientation selon les métadonnées de l'image.
- Le redimensionnement selon le type d'image.
- La conversion au format WebP avec une qualité de 80.

**Paramètres de redimensionnement**

| Type d'image | Dimensions | Mode |
| --- | --- | --- |
| Avatar utilisateur | 512 × 512 px | `cover` |
| Avatar animal | 512 × 512 px | `cover` |
| Photo d'animal | 1080 × 1080 px maximum | `inside` |
| Image de publication | 1080 × 1080 px maximum | `inside` |

Le mode `cover` permet d'obtenir une image carrée en recadrant l'image si nécessaire.

Le mode `inside` conserve les proportions de l'image tout en respectant les dimensions maximales. L'option `withoutEnlargement: true` empêche l'agrandissement des images de dimensions inférieures.

## 4. StorageService

Le service centralise les opérations liées au stockage des images.

| Méthode | Description | Retour |
| --- | --- | --- |
| `saveImage()` | Traite et enregistre une image | Chemin public de l'image |
| `saveImageWithSize()` | Traite et enregistre une image avec ses dimensions finales | Objet `SavedImage` |
| `remove()` | Supprime un fichier à partir de son chemin public | `void` |
| `removeDir()` | Supprime récursivement un répertoire | `void` |

La méthode `saveImage()` utilise en interne `saveImageWithSize()`, mais retourne uniquement le chemin public du fichier.

**Structure SavedImage**

```
type SavedImage = {
  url: string;
  width: number;
  height: number;
};
```

Les dimensions correspondent à celles de l'image après traitement, et non à celles du fichier original.

**Images des publications**

Les publications utilisent `saveImageWithSize()` afin de conserver les dimensions finales de leur image.

Les informations suivantes sont enregistrées dans le modèle Prisma `PostImage` :

- `image` : chemin public de l'image.
- `width` : largeur en pixels.
- `height` : hauteur en pixels.

Ces informations sont exposées dans les réponses de l'API via les champs `image`, `imageWidth` et `imageHeight`.

En l'absence d'image, ces trois champs valent `null`.

Les avatars et les photos des galeries utilisent `saveImage()` et ne conservent pas les dimensions de leurs images en base de données.

## 5. Organisation du stockage

**Répertoire racine**

Le répertoire de stockage est défini par la variable d'environnement `UPLOAD_DIR`.

Si cette variable n'est pas définie, le service utilise le répertoire `uploads`, résolu à partir du répertoire de travail de l'application.

Dans l'environnement Docker, le backend utilise `/app/uploads`.

**Arborescence**

```
uploads/
└── users/
    └── {userId}/
        ├── avatar/
        │   └── {uuid}.webp
        ├── pets/
        │   └── {petId}/
        │       ├── avatar/
        │       │   └── {uuid}.webp
        │       └── photos/
        │           ├── {uuid}.webp
        │           └── {uuid}.webp
        └── posts/
            └── {postId}/
                └── {uuid}.webp
```

**Nommage des fichiers**

Chaque fichier reçoit un nom généré avec `randomUUID()` et l'extension `.webp`.

Le nom original du fichier transmis par l'utilisateur n'est pas conservé.

Les répertoires nécessaires sont automatiquement créés lors de l'enregistrement.

**Sécurisation des chemins**

La méthode interne `resolveInside()` vérifie que chaque chemin résolu se situe à l'intérieur du répertoire racine de stockage.

Cette vérification empêche notamment l'utilisation de chemins relatifs permettant de sortir du répertoire d'upload.

## 6. Accès aux images

Les chemins enregistrés en base de données utilisent le préfixe public `/uploads/`.

Exemple :

```
/uploads/users/90ac7969-f128-4a4b-8b29-79f75853cfbd/avatar/b5d8a2c1-4e63-4f90-8a12-7c3e6d9b2051.webp
```

Les chemins retournés par l'API sont relatifs au domaine de l'application.

**Volume Docker partagé**

Le volume `uploads_data` est partagé entre le backend et Nginx.

| Service | Point de montage | Accès |
| --- | --- | --- |
| Backend | `/app/uploads` | Lecture et écriture |
| Nginx | `/var/www/uploads` | Lecture seule |

Ce volume permet de conserver les fichiers indépendamment du cycle de vie des conteneurs.

**Distribution par Nginx**

Les images sont directement servies par Nginx, sans passer par un controller NestJS.

```
location /uploads/ {
    alias /var/www/uploads/;
    autoindex off;
    limit_except GET {
        deny all;
    }
    add_header X-Content-Type-Options nosniff;
    expires 30d;
}
```

Cette configuration permet :

- La consultation des images via leur chemin public.
- La désactivation du listing des répertoires.
- L'autorisation des méthodes GET et HEAD uniquement.
- La désactivation de la détection automatique du type de contenu par le navigateur via `nosniff`.
- Une durée de cache HTTP de 30 jours.

**Contrôle d'accès**

Contrairement aux endpoints d'upload et de suppression, la consultation directe des fichiers via `/uploads/` ne nécessite pas de session authentifiée.

Toute personne disposant du chemin public d'une image peut y accéder tant que le fichier existe.

## 7. Cycle de vie des fichiers

**Ajout d'une image**

L'image est traitée et enregistrée avant que son chemin soit enregistré en base de données.

En cas d'échec de l'opération en base de données, le service métier concerné supprime le nouveau fichier ou le répertoire de la publication.

**Remplacement d'un avatar**

Lors du remplacement d'un avatar :

1. Le nouveau fichier est traité et enregistré.
2. Le chemin de l'avatar est mis à jour en base de données.
3. L'ancien fichier est supprimé.

Si la mise à jour en base de données échoue, le nouveau fichier est supprimé.

Chaque nouvel avatar dispose d'un chemin différent, évitant ainsi la réutilisation d'une ancienne image mise en cache sous le même chemin.

**Suppression des fichiers**

| Action | Suppression effectuée |
| --- | --- |
| Suppression d'un avatar | Fichier de l'avatar |
| Suppression d'une photo d'animal | Fichier de la photo |
| Suppression d'un animal | Répertoire complet de l'animal |
| Suppression d'une publication | Répertoire complet de la publication |
| Suppression d'un compte | Répertoire complet de l'utilisateur |

Les suppressions de fichiers sont effectuées après les opérations correspondantes en base de données.

La méthode `remove()` ignore les chemins absents ou ne commençant pas par `/uploads/`.

Les méthodes de suppression utilisent l'option `force: true`, permettant notamment de ne pas générer d'erreur si le fichier ou le répertoire est déjà absent.

Les opérations sur le système de fichiers ne font pas partie des transactions de la base de données.

## 8. Gestion des erreurs

Les erreurs liées à l'upload sont normalisées par `UploadExceptionFilter`.

Le champ `field` dépend de l'endpoint concerné : `avatar`, `photo` ou `image`.

**Exemple de réponse**

```
{
  "statusCode": 400,
  "errors": [
    {
      "field": "image",
      "code": "INVALID_FILE_TYPE"
    }
  ]
}
```

**Erreurs communes**

| HTTP | Code | Description |
| --- | --- | --- |
| 400 | FILE_REQUIRED | Aucun fichier transmis alors qu'il est obligatoire |
| 400 | INVALID_FILE_TYPE | Type MIME interdit, format réel non autorisé ou erreur de traitement de l'image |
| 400 | INVALID_UPLOAD | Mauvais nom de champ, plusieurs fichiers ou champs supplémentaires |
| 413 | FILE_TOO_LARGE | Le fichier dépasse 10 Mio |

L'erreur `FILE_REQUIRED` concerne les endpoints d'ajout d'avatar et de photo d'animal.

Pour les publications, l'image est facultative. Si aucun texte non vide ni aucune image n'est transmis, l'erreur `POST_EMPTY` est retournée.

Les erreurs métier spécifiques, notamment les erreurs de propriété, d'existence des ressources et de limite du nombre de photos, sont détaillées dans les sections correspondantes.

Les erreurs internes liées à l'écriture ou à la suppression des fichiers sur le système de fichiers ne disposent pas de code d'erreur personnalisé dans le `StorageService`.

# Messagerie

Les conversations sont privées et limitées à deux utilisateurs. Seuls les amis peuvent commencer une conversation et s'envoyer des messages. En cas de suppression d'une amitié, l'historique reste accessible, mais l'envoi de nouveaux messages est interdit. Toutes les dates sont retournées au format ISO 8601 UTC.

## 1. Créer ou récupérer une conversation

POST`/api/conversations`

Crée une conversation privée avec un ami ou retourne la conversation existante entre les deux utilisateurs.

**Request body**

```
{
  "receiverId": "0203a552-87d5-4418-bb09-32efea1d6eaf"
}
```

| Champ | Type | Obligatoire |
| --- | --- | --- |
| `receiverId` | UUID v4 | Oui |

**Succès - 201 Created (nouvelle conversation) ou 200 OK (existante)**

```
{
  "id": "95968c41-dcee-42e4-9251-5d760a62935e",
  "createdAt": "2026-11-30T21:29:00.000Z",
  "updatedAt": "2026-11-30T21:29:00.000Z"
}
```

**Particularités**

- `201` : une nouvelle conversation a été créée.
- `200` : une conversation existe déjà entre les deux utilisateurs.
- L'identifiant de l'utilisateur connecté est récupéré depuis la session.
- Il n'est pas nécessaire de vérifier côté frontend si une conversation existe déjà avant d'appeler cet endpoint.

**Erreurs possibles**

| HTTP | Code | Description |
| --- | --- | --- |
| 400 | RECEIVER_ID_REQUIRED | L’identifiant du destinataire est obligatoire |
| 400 | RECEIVER_ID_INVALID | L’identifiant du destinataire n’est pas un UUID valide |
| 400 | CANNOT_MESSAGE_YOURSELF | Impossible de créer une conversation avec soi-même |
| 403 | NOT_FRIENDS | Les utilisateurs doivent être amis pour échanger des messages |
| 404 | USER_NOT_FOUND | Utilisateur introuvable |
| 409 | CONVERSATION_CREATION_CONFLICT | La création de la conversation a échoué après plusieurs tentatives en raison d’un conflit de concurrence |

## 2. Récupérer mes conversations

GET`/api/conversations`

Retourne toutes les conversations auxquelles appartient l'utilisateur connecté, avec leurs participants, leur statut de présence et leur dernier message.

**Request body :** aucun.

**Response - 200 OK**

```
[
  {
    "id": "95968c41-dcee-42e4-9251-5d760a62935e",
    "createdAt": "2026-11-30T21:29:00.000Z",
    "updatedAt": "2026-11-30T21:29:43.409Z",
    "members": [
      {
        "id": "90ac7969-f128-4a4b-8b29-79f75853cfbd",
        "username": "Alice",
        "avatar": null,
        "isOnline": null
      },
      {
        "id": "0203a552-87d5-4418-bb09-32efea1d6eaf",
        "username": "Bob",
        "avatar": null,
        "isOnline": true
      }
    ],
    "lastMessage": {
      "id": "6127c6e0-8524-4d7b-901a-ad445700e0bd",
      "content": "Salut !",
      "sender": "0203a552-87d5-4418-bb09-32efea1d6eaf",
      "time": "2026-11-30T21:29:43.409Z"
    }
  }
]
```

**Particularités**

- Les conversations sont triées par `updatedAt` décroissant (les plus récentes en premier).
- `members` contient les deux participants, y compris l'utilisateur connecté.
- Chaque participant dispose d'un champ `isOnline` de type `boolean | null`.
- Le statut de présence est uniquement renseigné pour les amis de l'utilisateur connecté.
- `lastMessage` vaut `null` si aucun message n'a encore été envoyé.
- `avatar` peut être `null`.
- Si l'utilisateur n'a aucune conversation, retourne `[]`.
- Les conversations avec d'anciens amis restent accessibles, mais leur statut de présence vaut `null`.

**Erreurs possibles :** Aucune erreur personnalisée supplémentaire.

## 3. Récupérer une conversation spécifique

GET`/api/conversations/:id`

Retourne les informations d'une conversation spécifique.

**Path parameters**

| Champ | Type | Description |
| --- | --- | --- |
| `id` | UUID v4 | Identifiant de la conversation |

**Request body :** aucun.

**Response - 200 OK**

```
{
  "id": "95968c41-dcee-42e4-9251-5d760a62935e",
  "createdAt": "2026-11-30T21:29:00.000Z",
  "updatedAt": "2026-11-30T21:29:43.409Z",
  "members": [
    {
      "id": "90ac7969-f128-4a4b-8b29-79f75853cfbd",
      "username": "Alice",
      "avatar": null,
      "isOnline": null
    },
    {
      "id": "0203a552-87d5-4418-bb09-32efea1d6eaf",
      "username": "Bob",
      "avatar": null,
      "isOnline": true
    }
  ],
  "lastMessage": {
    "id": "6127c6e0-8524-4d7b-901a-ad445700e0bd",
    "content": "Salut !",
    "sender": "0203a552-87d5-4418-bb09-32efea1d6eaf",
    "time": "2026-11-30T21:29:43.409Z"
  }
}
```

**Particularités**

- Même structure qu'un élément retourné par `GET /api/conversations`, mais sous forme d'objet unique.
- Seuls les participants peuvent accéder à la conversation.
- Cet endpoint ne retourne pas l'historique complet des messages.
- Le champ `isOnline` respecte les mêmes règles de visibilité que dans la liste des conversations.

**Erreurs possibles**

| HTTP | Code | Description |
| --- | --- | --- |
| 400 | CONVERSATION_ID_INVALID | L’identifiant de la conversation n’est pas un UUID valide |
| 403 | CONVERSATION_FORBIDDEN | L’utilisateur n’est pas membre de la conversation |
| 404 | CONVERSATION_NOT_FOUND | Conversation introuvable |

## 4. Récupérer les messages d'une conversation

GET `/api/conversations/:id/messages`

Retourne l'historique des messages d'une conversation avec une pagination par curseur.

**Path parameters**

| Champ | Type | Description |
| --- | --- | --- |
| `id` | UUID v4 | Identifiant de la conversation |

**Query parameters**

| Champ | Type | Obligatoire |
| --- | --- | --- |
| `cursor` | UUID v4 | Non |

**Request body :** aucun.

**Response - 200 OK**

```
{
  "conversationId": "95968c41-dcee-42e4-9251-5d760a62935e",
  "members": [
    "90ac7969-f128-4a4b-8b29-79f75853cfbd",
    "0203a552-87d5-4418-bb09-32efea1d6eaf"
  ],
  "messages": [
    {
      "id": "2fa1cee8-3ee1-46ff-8819-ff5f6a9b437f",
      "content": "Coucou !",
      "sender": "90ac7969-f128-4a4b-8b29-79f75853cfbd",
      "time": "2026-11-30T21:29:30.098Z"
    },
    {
      "id": "6127c6e0-8524-4d7b-901a-ad445700e0bd",
      "content": "Salut !",
      "sender": "0203a552-87d5-4418-bb09-32efea1d6eaf",
      "time": "2026-11-30T21:29:43.409Z"
    }
  ],
  "nextCursor": null,
  "hasMore": false
}
```

**Particularités**

- Maximum de 50 messages par requête.
- Sans curseur, retourne les 50 messages les plus récents (ou moins).
- Les messages d'une page sont triés chronologiquement, du plus ancien au plus récent.
- `members` contient uniquement les identifiants des deux participants.
- `sender` correspond à l'identifiant de l'utilisateur ayant envoyé le message.
- `hasMore` indique si des messages plus anciens sont disponibles.
- `nextCursor` contient le curseur à utiliser pour charger la page suivante, ou `null` si l'intégralité de l'historique a été récupérée.
- Si aucun message n'existe, `messages` vaut `[]`, `nextCursor` vaut `null` et `hasMore` vaut `false`.

**Fonctionnement de la pagination**

Exemple d'une conversation contenant 120 messages, numérotés ici pour illustrer leur ordre chronologique.

1-20 / 21-70 / 71-120

Plus ancien - Plus récent

**Requête 1 - ouverture du chat**

Messages 71 à 120

hasMore: true · nextCursor: UUID du message 71

**Requête 2 - scroll vers le haut**

Messages 21 à 70

hasMore: true · nextCursor: UUID du message 21

**Requête 3 - scroll vers le haut**

Messages 1 à 20

hasMore: false · nextCursor: null

Premier chargement :

```
GET /api/conversations/:id/messages
```

Chargement des messages précédents :

```
GET /api/conversations/:id/messages?cursor=<nextCursor>
```

Les messages récupérés lors des chargements suivants doivent être ajoutés **avant** les messages déjà affichés, sans remplacer l'historique existant.

Ne plus effectuer de requête de pagination lorsque `hasMore` vaut `false`.

**Erreurs possibles**

| HTTP | Code | Description |
| --- | --- | --- |
| 400 | CONVERSATION_ID_INVALID | L’identifiant de la conversation n’est pas un UUID valide |
| 400 | CURSOR_INVALID | Le curseur de pagination est mal formaté, inexistant ou ne correspond pas à un message de la conversation concernée |
| 403 | CONVERSATION_FORBIDDEN | L’utilisateur n’est pas membre de la conversation |
| 404 | CONVERSATION_NOT_FOUND | Conversation introuvable |

## 5. Envoyer un message

POST `/api/conversations/:id/messages`

Envoie et sauvegarde un nouveau message dans une conversation existante.

**Path parameters**

| Champ | Type | Description |
| --- | --- | --- |
| `id` | UUID v4 | Identifiant de la conversation |

**Request body**

```
{
  "content": "Coucou !"
}
```

| Champ | Type | Obligatoire | Contraintes |
| --- | --- | --- | --- |
| `content` | string | Oui | 1 à 2 000 caractères après trim |

**Response - 201 Created**

```
{
  "id": "2fa1cee8-3ee1-46ff-8819-ff5f6a9b437f",
  "content": "Coucou !",
  "sender": "90ac7969-f128-4a4b-8b29-79f75853cfbd",
  "time": "2026-11-30T21:29:30.098Z"
}
```

**Particularités**

- L'identifiant de l'expéditeur est récupéré depuis la session. Il ne doit pas être envoyé dans le body.
- Les espaces en début et fin de message sont automatiquement supprimés.
- Les messages vides ou composés uniquement d'espaces sont refusés.
- Les deux participants doivent toujours être amis.
- La date `updatedAt` de la conversation est automatiquement actualisée.
- La réponse contient directement le message sauvegardé, qui peut être ajouté à l'affichage sans recharger l'historique.

**Erreurs possibles**

| HTTP | Code | Description |
| --- | --- | --- |
| 400 | CONVERSATION_ID_INVALID | L’identifiant de la conversation n’est pas un UUID valide |
| 400 | MESSAGE_CONTENT_INVALID_TYPE | Le contenu du message doit être une chaîne de caractères |
| 400 | MESSAGE_CONTENT_REQUIRED | Le contenu du message est obligatoire et ne peut pas être vide |
| 400 | MESSAGE_CONTENT_TOO_LONG | Le message dépasse la limite de 2 000 caractères |
| 403 | CONVERSATION_FORBIDDEN | L’utilisateur n’est pas membre de la conversation |
| 403 | NOT_FRIENDS | Les utilisateurs doivent être amis pour échanger des messages |
| 404 | CONVERSATION_NOT_FOUND | Conversation introuvable |

## 6. Messagerie en temps réel

**Événement `newMessage`**

Déclenché lorsqu'un nouveau message est sauvegardé avec succès via :

`POST /api/conversations/:id/messages`

**Payload**

```
{
  "conversationId": "95968c41-dcee-42e4-9251-5d760a62935e",
  "message": {
    "id": "6127c6e0-8524-4d7b-901a-ad445700e0bd",
    "content": "Salut !",
    "sender": "0203a552-87d5-4418-bb09-32efea1d6eaf",
    "time": "2026-11-30T21:29:43.409Z"
  }
}
```

| Champ | Type | Description |
| --- | --- | --- |
| `conversationId` | UUID v4 | Identifiant de la conversation |
| `message.id` | UUID v4 | Identifiant du message |
| `message.content` | string | Contenu du message |
| `message.sender` | UUID v4 | Identifiant de l'expéditeur |
| `message.time` | string | Date ISO 8601 UTC |

**Écoute de l'événement**

```
socket.on('newMessage', (payload) => {
  console.log(payload.conversationId);
  console.log(payload.message);
});
```

**Particularités**

- L'événement est envoyé aux deux participants, y compris l'expéditeur.
- Tous leurs onglets et appareils connectés reçoivent l'événement.
- Aucun autre utilisateur ne reçoit le message.
- Le message est sauvegardé en base de données avant sa diffusion.
- La structure de `message` est identique à la réponse du POST REST.

**Comportement attendu côté frontend**

À la réception de `newMessage` :

- Ajouter le message à la conversation correspondante si elle est affichée.
- Actualiser le dernier message de la conversation.
- Actualiser la date `updatedAt` avec `message.time`.
- Replacer la conversation en tête de liste si nécessaire.
- Actualiser la liste des conversations si la conversation reçue est inconnue.

**Attention aux doublons :** l'expéditeur reçoit à la fois la réponse HTTP du POST et l'événement WebSocket. Les messages doivent être dédupliqués à partir de leur `id`, indépendamment de leur ordre de réception.

**Messages reçus hors ligne**

Les messages sont sauvegardés même lorsque leur destinataire est déconnecté.

Les événements WebSocket manqués ne sont pas rejoués automatiquement lors de la reconnexion.

Il faut utiliser les endpoints REST pour récupérer l'historique et synchroniser les conversations.

## 7. Gestion de la pastille de messagerie

Les messages privés ne génèrent pas de notification `MESSAGE`. Ils disposent de leur propre événement WebSocket `newMessage`, qui peut être utilisé pour afficher une pastille sur l'icône de messagerie.

**Conditions d'affichage**

L'événement étant reçu par l'expéditeur et le destinataire, afficher la pastille uniquement si :

- `message.sender !== currentUserId`
- La conversation concernée n'est pas actuellement ouverte et visible.

**Suggestion d'implémentation**

Il est possible de conserver un `Set` des identifiants des conversations non lues.

- Ajouter l'identifiant de la conversation au `Set` lorsqu'un message reçu remplit les conditions ci-dessus.
- Retirer l'identifiant du `Set` lorsque la conversation correspondante est ouverte et visible.
- Afficher la pastille tant que le `Set` n'est pas vide.

**Limites**

Le backend ne gère pas le statut de lecture des messages.

Cette solution est locale au frontend et ne couvre pas automatiquement les messages reçus hors connexion. Le statut de lecture n'est pas synchronisé entre les différents appareils.

## 8. Affichage du statut en ligne

Le statut de présence des participants est directement inclus dans le champ `isOnline` des objets `members` retournés par les endpoints suivants :

- `GET /api/conversations`
- `GET /api/conversations/:id`

Il est déterminé à partir des relations d'amitié enregistrées en base de données et des connexions WebSocket actives gérées par `PresenceService`.

**Valeurs possibles**

| Valeur | Description |
| --- | --- |
| `true` | Le participant est un ami et possède au moins une connexion WebSocket active. |
| `false` | Le participant est un ami et ne possède aucune connexion WebSocket active. |
| `null` | Le participant n'est pas un ami ou correspond à l'utilisateur connecté lui-même. |

**Visibilité du statut**

Dans les réponses des endpoints de messagerie, le statut de présence d'un autre participant est accessible uniquement si une relation d'amitié au statut `ACCEPTED` existe avec l'utilisateur connecté.

Lorsqu'une amitié est supprimée, la conversation et son historique restent accessibles, mais le statut de présence de l'ancien ami vaut `null` lors des prochaines requêtes REST.

**Récupération du statut**

Le statut de l'autre participant peut être récupéré directement depuis les données de la conversation :

```
const otherMember = conversation.members.find(
  member => member.id !== currentUser.id
);

const isOnline = otherMember?.isOnline;
```

**Actualisation en temps réel**

L'événement WebSocket `presenceChanged` permet d'actualiser le statut de présence des amis sans effectuer de nouvelle requête REST.

```
{
  "userId": "0203a552-87d5-4418-bb09-32efea1d6eaf",
  "isOnline": true
}
```

Le champ `userId` correspond à l'identifiant du participant dont le statut a changé.

**Particularités**

- Aucune requête supplémentaire vers l'endpoint des amis n'est nécessaire pour récupérer le statut initial des participants.
- Une session HTTP authentifiée ne suffit pas à considérer un utilisateur comme étant en ligne.
- Un utilisateur reste considéré comme en ligne tant qu'il possède au moins une connexion WebSocket active.
- Un statut `null` ne doit pas être assimilé à un statut `false`.
- La suppression d'une amitié ne déclenche pas d'événement WebSocket. La visibilité du statut est donc réévaluée lors de la prochaine récupération des conversations.
- Après une reconnexion WebSocket, les statuts peuvent être resynchronisés via les endpoints REST de messagerie.

Le fonctionnement détaillé de l'événement `presenceChanged` est documenté dans la section Amitiés.

# WebSockets & Realtime

Le backend utilise Socket.IO pour permettre la réception de messages et de notifications ainsi que l'actualisation des demandes d'amis et du statut en ligne des amis en temps réel.

Les WebSockets complètent les endpoints REST existants, mais ne les remplacent pas.

## 1. Connexion

**Protocole :** Socket.IO

**Path :** `/socket.io/`

**Transport :** WebSocket uniquement.

**Authentification :** cookie de session `transcendence.sid`.

Installation côté frontend

```
npm install socket.io-client
```

Initialisation

```
import { io } from 'socket.io-client';

const socket = io({
  transports: ['websocket'],
});
```

La connexion utilise la même origine que le frontend. Le navigateur transmet automatiquement le cookie de session.

**Particularités**

- La connexion doit être établie après authentification.
- Aucun token ou identifiant utilisateur ne doit être transmis manuellement.
- Une seule instance Socket.IO par onglet doit être partagée dans l'application.
- Plusieurs onglets ou appareils peuvent être connectés simultanément.
- Aucune inscription manuelle à une room n'est nécessaire.

## 2. Événements disponibles

| Événement | Direction | Description |
| --- | --- | --- |
| `newMessage` | Serveur → Client | Nouveau message sauvegardé |
| `presenceChanged` | Serveur → Client | Changement du statut en ligne d'un ami |
| `newNotification` | Serveur → Client | Nouvelle notification |
| `friendRequestChanged` | Serveur → Client | Modification d’une demande d’ami |
| `connect` | Socket.IO | Connexion établie |
| `disconnect` | Socket.IO | Connexion interrompue |
| `connect_error` | Socket.IO | Échec de connexion |

Aucun événement métier ne doit être envoyé par le frontend via `socket.emit()`.

Les actions utilisateur continuent de passer par les endpoints REST.

## 3. Gestion des connexions et des sessions

**Connexion refusée**

Une connexion sans session valide est refusée avec l'erreur :

`NOT_AUTHENTICATED`

```
socket.on('connect_error', (error) => {
  console.log(error.message);
});
```

Une origine non autorisée peut également provoquer une erreur de connexion.

**Déconnexion volontaire**

Lors d'un logout via `POST /api/auth/logout`, le backend ferme automatiquement toutes les connexions WebSocket associées à la session détruite.

Les autres sessions du même utilisateur restent connectées.

**Expiration de session**

Le backend vérifie la validité des sessions toutes les 30 secondes.

Si une session n'est plus valide, les connexions associées sont automatiquement fermées.

**Déconnexion imposée par le serveur**

```
socket.on('disconnect', (reason) => {
  if (reason === 'io server disconnect') {
    // Check authentication via GET /api/auth/me
  }
});
```

En cas de déconnexion imposée par le serveur :

- Vérifier l'authentification via `GET /api/auth/me`.
- Si la réponse est `401`, réinitialiser l'état d'authentification et rediriger vers la page de connexion.
- Ne pas tenter de reconnexion automatique en boucle.

**Perte de connexion réseau**

Socket.IO gère automatiquement les tentatives de reconnexion en cas de coupure réseau.

## 4. Initialisation et reconnexion

Lors de l'initialisation de l'application après authentification et après chaque reconnexion WebSocket, synchroniser les données via les endpoints REST.

| Endpoint | Données |
| --- | --- |
| `GET /api/notifications` | Notifications et statut de lecture |
| `GET /api/friend-requests` | Demandes d'amis |
| `GET /api/conversations` | Liste des conversations, statut de présence des participants et derniers messages |
| `GET /api/users/:id/friends` | Liste des amis et statut en ligne |
| `GET /api/conversations/:id/messages` | Messages de la conversation actuellement affichée, le cas échéant |
- Les événements WebSocket manqués pendant une déconnexion ne sont pas rejoués automatiquement.
- Les messages et les notifications doivent être dédupliqués à partir de leur `id` afin d'éviter les doublons entre REST et WebSocket.
- Les listeners globaux doivent rester actifs sur l'ensemble des pages authentifiées, indépendamment de la page affichée.

## 5. Gestion des listeners

Les listeners ne doivent pas être enregistrés plusieurs fois lors des rendus React.

Ils doivent être supprimés lorsque le composant concerné est démonté.

```
useEffect(() => {
  const handleNewMessage = (payload) => {
    // Update messages
  };

  socket.on('newMessage', handleNewMessage);

  return () => {
    socket.off('newMessage', handleNewMessage);
  };
}, [socket]);
```

La connexion Socket.IO doit être gérée globalement afin de rester active lors de la navigation entre les pages authentifiées.

## 6. Configuration backend

Variable d'environnement obligatoire dans le `.env` :

```
WS_ALLOWED_ORIGINS=https://localhost:8443,https://lauzanimo.ch
```

Cette variable contient les origines autorisées à établir une connexion WebSocket.

## 7. Répartition REST / WebSocket

| Action | Technologie |
| --- | --- |
| Créer une conversation | REST |
| Récupérer les conversations | REST |
| Charger l'historique des messages | REST |
| Paginer les messages | REST |
| Envoyer un message | REST |
| Recevoir un nouveau message en direct | WebSocket |
| Récupérer le statut initial des amis | REST |
| Actualiser le statut des amis en direct | WebSocket |
| Gérer les demandes d’amis | REST |
| Être informé d’une modification des demandes d’amis | WebSocket |
| Récupérer les notifications | REST |
| Marquer les notifications comme lues | REST |
| Recevoir une nouvelle notification en direct | WebSocket |
| Resynchroniser les données après une déconnexion | REST |

# Notifications

Les notifications permettent d'informer un utilisateur des interactions concernant son compte, ses publications et ses animaux.

Les demandes d'amis en attente et les messages privés sont gérés séparément, respectivement dans les sections Amitiés et Messagerie.

Toutes les dates sont retournées au format ISO 8601 UTC.

## 1. Récupérer mes notifications

GET `/api/notifications`

Retourne les notifications de l'utilisateur connecté.

**Request body :** aucun.

**Response - 200 OK**

```
[
  {
    "id": "95968c41-dcee-42e4-9251-5d760a62935e",
    "read": false,
    "type": "POST_LIKE",
    "createdAt": "2026-12-12T13:31:38.570Z",
    "updatedAt": "2026-12-12T13:31:38.570Z",
    "userId": "90ac7969-f128-4a4b-8b29-79f75853cfbd",
    "actorId": "0203a552-87d5-4418-bb09-32efea1d6eaf",
    "postId": "6127c6e0-8524-4d7b-901a-ad445700e0bd",
    "petPhotoId": null,
    "commentId": null,
    "actor": {
      "id": "0203a552-87d5-4418-bb09-32efea1d6eaf",
      "username": "bob",
      "firstname": "Bob",
      "lastname": "Smith",
      "avatar": null
    },
    "petPhoto": null
  }
]
```

**Structure d'une notification**

| Champ | Type | Description |
| --- | --- | --- |
| `id` | UUID v4 | Identifiant de la notification |
| `read` | boolean | Indique si la notification a été lue |
| `type` | string | Type de notification |
| `createdAt` | string | Date de création |
| `updatedAt` | string | Date de dernière modification |
| `userId` | UUID v4 | Identifiant du destinataire |
| `actorId` | UUID v4 ou null | Identifiant de l'utilisateur à l'origine de l'action |
| `postId` | UUID v4 ou null | Identifiant de la publication concernée |
| `petPhotoId` | UUID v4 ou null | Identifiant de la photo concernée |
| `commentId` | UUID v4 ou null | Identifiant du commentaire concerné |
| `actor` | object ou null | Informations sur l'utilisateur à l'origine de l'action |
| `petPhoto` | object ou null | Informations permettant d'identifier l'animal concerné |

**Particularités**

- L'identifiant de l'utilisateur connecté est récupéré depuis la session.
- Les notifications sont triées par `createdAt` décroissant (les plus récentes en premier).
- Les notifications lues et non lues sont retournées.
- `read: false` correspond à une notification non lue.
- `read: true` correspond à une notification lue.
- `actorId` et `actor` peuvent être `null`.
- Vérifier que `actor` n'est pas `null` avant d'accéder à ses propriétés.
- `actor.avatar` peut être `null`.
- Les champs de cible dépendent du type de notification.
- Si l'utilisateur n'a aucune notification, retourne `[]`.
- La structure d'une notification est identique à celle du payload de l'événement WebSocket `newNotification`.

**Erreurs possibles :** aucune erreur personnalisée supplémentaire.

## 2. Marquer une notification comme lue

PATCH `/api/notifications/:id/read`

Marque une notification de l'utilisateur connecté comme lue.

**Path parameters**

| Champ | Type | Description |
| --- | --- | --- |
| `id` | UUID v4 | Identifiant de la notification |

**Request body :** aucun.

**Response - 204 No Content**

Aucun contenu retourné.

**Particularités**

- Seul le destinataire de la notification peut effectuer cette action.
- Le champ `read` de la notification passe à `true`.
- La notification n'est pas supprimée.
- Si la notification est déjà lue, l'endpoint retourne également `204`.
- Aucun événement WebSocket n'est envoyé lors de cette action.

**Comportement attendu côté frontend**

Après réception du succès HTTP, mettre à jour localement le champ `read` de la notification concernée et actualiser le compteur de notifications non lues.

Il n'est pas nécessaire de recharger toute la liste des notifications après cette action.

**Erreurs possibles**

| HTTP | Code | Description |
| --- | --- | --- |
| 400 | NOTIFICATION_ID_INVALID | L’identifiant de la notification n’est pas un UUID v4 valide |
| 404 | NOTIFICATION_NOT_FOUND | La notification n’existe pas ou n’appartient pas à l’utilisateur connecté |

## 3. Marquer toutes les notifications comme lues

PATCH `/api/notifications/read-all`

Marque toutes les notifications de l'utilisateur connecté comme lues.

**Request body :** aucun.

**Response - 204 No Content**

Aucun contenu retourné.

**Particularités**

- L'identifiant de l'utilisateur connecté est récupéré depuis la session.
- Toutes ses notifications non lues sont marquées comme lues.
- Les notifications ne sont pas supprimées.
- Si aucune notification non lue n'existe, l'endpoint retourne également `204`.
- Aucun événement WebSocket n'est envoyé lors de cette action.

**Comportement attendu côté frontend**

Après réception du succès HTTP, mettre à jour le champ `read` des notifications concernées dans l'état du frontend et recalculer le compteur de notifications non lues.

Les éventuelles nouvelles notifications reçues simultanément par WebSocket doivent être prises en compte. En cas de doute sur leur statut de lecture, effectuer une resynchronisation via `GET /api/notifications`.

**Erreurs possibles :** aucune erreur personnalisée supplémentaire.

## 4. Types de notifications

| Type | Utilisé | Signification |
| --- | --- | --- |
| `FRIEND_ACCEPTED` | Oui | X a accepté votre demande d'ami. |
| `POST_LIKE` | Oui | X a aimé votre publication. |
| `COMMENT` | Oui | X a commenté votre publication. |
| `PET_PHOTO_LIKE` | Oui | X a aimé une photo de votre animal. |
| `FRIEND_REQUEST` | Non | Géré séparément via `friendRequestChanged`. |
| `MESSAGE` | Non | Géré séparément via `newMessage`. |

Les types `FRIEND_REQUEST` et `MESSAGE` sont définis dans le schéma Prisma, mais ne sont pas utilisés par les fonctionnalités actuelles.

Le champ `actor`, lorsqu'il n'est pas `null`, contient les informations de l'utilisateur à l'origine de l'action.

Le frontend peut utiliser le champ `type` pour déterminer le texte, l'icône et la destination associés à chaque notification.

**Particularités**

- Un utilisateur ne reçoit pas de notification pour ses propres actions.
- Un like répété ne génère pas de notification supplémentaire.
- Un unlike ne supprime pas la notification existante.
- Un nouveau like après un unlike génère une nouvelle notification.
- Les demandes d'amis en attente ne génèrent pas de notification.
- L'acceptation d'une demande d'ami génère une notification `FRIEND_ACCEPTED` pour l'expéditeur initial.
- Les messages privés ne génèrent pas de notification `MESSAGE`.
- Un échec de création ou de diffusion d'une notification n'annule pas l'action métier qui l'a déclenchée.

## 5. Notifications en temps réel

**Événement `newNotification`**

Déclenché lorsqu'une nouvelle notification est créée et diffusée par le backend.

**Payload**

```
{
  "id": "95968c41-dcee-42e4-9251-5d760a62935e",
  "read": false,
  "type": "POST_LIKE",
  "createdAt": "2026-12-12T13:31:38.570Z",
  "updatedAt": "2026-12-12T13:31:38.570Z",
  "userId": "90ac7969-f128-4a4b-8b29-79f75853cfbd",
  "actorId": "0203a552-87d5-4418-bb09-32efea1d6eaf",
  "postId": "6127c6e0-8524-4d7b-901a-ad445700e0bd",
  "petPhotoId": null,
  "commentId": null,
  "actor": {
    "id": "0203a552-87d5-4418-bb09-32efea1d6eaf",
    "username": "bob",
    "firstname": "Bob",
    "lastname": "Smith",
    "avatar": null
  },
  "petPhoto": null
}
```

**Écoute de l'événement**

```
socket.on('newNotification', (notification) => {
  console.log(notification);
});
```

**Particularités**

- La notification est sauvegardée en base de données avant sa diffusion.
- L'événement est envoyé uniquement au destinataire de la notification.
- L'événement est diffusé à tous les onglets et appareils connectés du destinataire.
- Le payload possède la même structure qu'un élément retourné par `GET /api/notifications`.
- Une nouvelle notification possède initialement `read: false`.

**Comportement attendu côté frontend**

À la réception de `newNotification` :

- Ajouter la notification à la liste existante.
- Conserver le tri par date de création décroissante.
- Actualiser le compteur de notifications non lues.
- Mettre à jour l'indicateur visuel associé aux notifications.

Les notifications doivent être dédupliquées à partir de leur `id`, notamment lors d'une synchronisation REST.

Il n'est pas nécessaire de recharger toute la liste à chaque réception de `newNotification`.

**Notifications reçues hors ligne**

Les événements WebSocket manqués ne sont pas rejoués automatiquement lors de la reconnexion.

Après une reconnexion WebSocket, récupérer les notifications via :

`GET /api/notifications`

Les notifications sauvegardées en base de données restent ainsi récupérables même si leur événement WebSocket n'a pas été reçu.

## 6. Gestion du compteur de notifications non lues

Le compteur correspond au nombre de notifications dont le champ `read` vaut `false`.

**Suggestion d'implémentation**

```
const unreadCount = notifications.filter(
  notification => notification.read === false
).length;
```

Le compteur doit être actualisé :

- Lors du chargement initial des notifications.
- À la réception de `newNotification`.
- Après avoir marqué une notification comme lue.
- Après avoir marqué toutes les notifications comme lues.
- Après une resynchronisation via REST.

Il est recommandé de calculer le compteur à partir de l'état des notifications plutôt que de maintenir un compteur indépendant, afin d'éviter les incohérences.

Si aucune notification n'est non lue, masquer l'indicateur visuel associé.

Le compteur des notifications est indépendant de la pastille de messagerie et des demandes d'amis en attente.

**Synchronisation entre les appareils**

Les actions permettant de marquer les notifications comme lues ne déclenchent aucun événement WebSocket.

Le statut de lecture est sauvegardé en base de données, mais les autres onglets et appareils ne sont pas automatiquement actualisés.

Une nouvelle requête `GET /api/notifications` permet de resynchroniser leur état.

## 7. Cibles des notifications

Les réponses de `GET /api/notifications` et de l'événement WebSocket `newNotification` contiennent les champs permettant d'identifier la cible d'une notification.

```
postId: string | null;
commentId: string | null;
petPhotoId: string | null;
petPhoto: { petId: string } | null;
```

**Navigation au clic sur une notification**

| Type de notification | Champs à utiliser | Destination |
| --- | --- | --- |
| `POST_LIKE` | `postId` | Publication concernée |
| `COMMENT` | `postId`, `commentId` | Publication et commentaire concerné |
| `PET_PHOTO_LIKE` | `petPhoto.petId`, `petPhotoId` | Profil de l'animal et photo concernée |
| `FRIEND_ACCEPTED` | `actorId` | Profil du nouvel ami |

**Particularités**

- Les champs de cible peuvent être `null`.
- Vérifier leur valeur avant toute redirection.
- `actorId` correspond à l'utilisateur à l'origine de l'action et peut être `null`.
- `userId` correspond au destinataire de la notification.
- `id` correspond à l'identifiant de la notification elle-même.
- `petPhotoId` correspond à l'identifiant de la photo, et non à celui de l'animal.
- `petPhoto.petId` correspond à l'identifiant de l'animal.

## 8. Suppression automatique des notifications

Lorsqu'une entité associée à une notification est supprimée, la notification correspondante est automatiquement supprimée de la base de données par suppression en cascade.

Cela concerne :

- La publication associée (`postId`).
- Le commentaire associé (`commentId`).
- La photo d'animal associée (`petPhotoId`).
- L'utilisateur à l'origine de l'action (`actorId`).
- Le destinataire de la notification (`userId`).

Aucun événement WebSocket spécifique n'est envoyé lors de cette suppression en cascade.

**Comportement attendu côté frontend**

Il est recommandé de rafraîchir la liste des notifications à chaque ouverture du panneau de notifications via :

`GET /api/notifications`

Remplacer la liste locale par les données récupérées, en tenant compte des éventuelles notifications reçues simultanément par WebSocket, puis recalculer le compteur de notifications non lues.

Cette actualisation permet notamment :

- De retirer de l'affichage les notifications supprimées en cascade.
- De récupérer les éventuelles notifications manquantes.
- De resynchroniser les statuts de lecture modifiés depuis un autre onglet ou appareil.

Si une cible n'est plus accessible au moment de la navigation, gérer l'erreur retournée par l'endpoint concerné et actualiser la liste des notifications si nécessaire.