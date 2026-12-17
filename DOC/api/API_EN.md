# Lauzanimo API Technical Documentation

*Written, structured and technically reviewed by Lisa Labatut (llabatut), Tech Lead.*

# General information

Custom error format:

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

- Multiple errors may be returned simultaneously.
- The `field` field is optional.
- Properties disallowed in DTOs may result in HTTP 400 with a default validation message.

All REST endpoints in the API require an authenticated session (`transcendence.sid`), are protected by `SessionGuard` and may return HTTP 401 `NOT_AUTHENTICATED`, except for the following routes:

- POST `/api/auth/register`
- POST `/api/auth/login`
- POST `/api/auth/logout`
- GET `/api/auth/42`
- GET `/api/auth/42/callback`

`NOT_AUTHENTICATED` is omitted from the tables below.

Do not automatically log out on every HTTP 401 response. Some indicate credential, password or OAuth errors.

# Sessions and cookies

Authentication uses server-side sessions. Sessions are stored in PostgreSQL and identified by a cookie that the browser automatically sends with requests.

HTTP requests and WebSocket connections share this mechanism.

## 1. Architecture

Session management relies on the following components:

| Component | Role |
| --- | --- |
| `express-session` | Session middleware management |
| `connect-pg-simple` | Session storage in PostgreSQL |
| PostgreSQL | Session data persistence |
| HashiCorp Vault | Session signing secret storage |
| `SessionGuard` | Protection of authenticated endpoints |
| `SessionIoAdapter` | Session integration with Socket.IO |
| Nginx | Reverse proxy and TLS termination |

Unlike JWT-based authentication, this system keeps session data on the server. The browser holds only a cookie containing the signed session ID.

In particular, this architecture allows the server to invalidate a session without waiting for the cookie to expire.

## 2. Session storage

Sessions are stored in a PostgreSQL table named `session`, managed by `connect-pg-simple`.

The `createTableIfMissing: true` option automatically creates this table if it does not exist.

The store uses the PostgreSQL connection pool initialized by the backend.

**Table structure**

| Field | Description |
| --- | --- |
| `sid` | Unique session ID |
| `sess` | Session data in JSON format |
| `expire` | Server-side session expiration date |

PostgreSQL storage allows sessions to persist independently of the backend process, including across restarts, provided that the data and signing secret are retained.

**Application session data**

Application data is declared in `src/auth/types/session.d.ts`.

| Field | Type | Description |
| --- | --- | --- |
| `userId` | string | Authenticated user ID |
| `oauthState` | string | Random value used to validate the OAuth callback |
| `oauthMode` | `'login'` or `'link'` | 42 OAuth flow mode |
| `oauthLinkUserId` | string | ID of the user to link the 42 account to |
| `oauthRedirectUri` | string | Callback URI used during the OAuth flow |

All these fields are optional.

A session can exist without being authenticated, particularly during an OAuth flow. The guard considers a session authenticated only if `userId` is present.

## 3. Session cookie

The cookie used to identify the session is named `transcendence.sid`.

**Configuration**

| Attribute | Value | Description |
| --- | --- | --- |
| `name` | `transcendence.sid` | Cookie name |
| `httpOnly` | `true` | Prevents JavaScript from accessing the cookie |
| `secure` | `true` | Restricts cookie transmission to secure connections |
| `sameSite` | `lax` | Restricts cookie transmission on cross-site requests |
| `maxAge` | `86400000` ms | Configured cookie lifetime: 24 hours |
| `path` | `/` | Applies the cookie to the entire site |
| `domain` | Unset | Restricts the cookie to the host that issued it |

In particular, the `SameSite=Lax` attribute allows the browser to send the cookie when navigating back to the application via GET from the 42 OAuth provider.

**Middleware configuration**

| Option | Value | Description |
| --- | --- | --- |
| `resave` | `false` | Avoids routinely rewriting unchanged sessions |
| `saveUninitialized` | `false` | Prevents new, uninitialized sessions from being saved |
| `store` | PostgreSQL | Persistent session storage |
| `secret` | Secret retrieved from Vault | Session ID signing |

**Specifics**

- The cookie contains no personal user data.
- The session ID is signed to detect cookie tampering.
- The cookie is inaccessible via `document.cookie`.
- The frontend does not need to store an authentication token in `localStorage` or `sessionStorage`.
- The browser automatically sends the cookie with same-origin requests.

## 4. Session lifecycle

**Creation and authentication**

On successful login via `POST /api/auth/login`:

1. The login credentials are verified.
2. The session is regenerated.
3. The user ID is stored in `req.session.userId`.
4. The session is explicitly saved in PostgreSQL.
5. An HTTP 200 response confirms login.

Regenerating the session helps prevent *session fixation* attacks.

Registration via `POST /api/auth/register` does not automatically create an authenticated session.

**42 OAuth authentication**

When an OAuth flow starts, the information required to validate it is temporarily stored in the session.

This information is consumed and removed from the session during callback processing.

On successful OAuth authentication in `login` mode, the session is regenerated, then the user ID is recorded and saved.

In `link` mode, the 42 account is linked to the authenticated user without regenerating the existing session.

The Authentication section describes the OAuth flow in detail.

**Usage**

During an authenticated request:

1. The browser sends the session cookie.
2. The middleware verifies the session ID signature.
3. The corresponding session is retrieved from PostgreSQL.
4. The backend can access session data via `req.session`.
5. `SessionGuard` checks for `req.session.userId` on protected routes.

**Expiration**

The configured cookie lifetime is 24 hours.

The PostgreSQL store also maintains a separate expiration date for each session.

A missing, expired or destroyed session no longer grants access to protected endpoints, even if the browser still holds the old cookie.

**Logout**

When `POST /api/auth/logout` is called:

1. The current session ID is retrieved.
2. The session is destroyed on the server.
3. WebSocket connections associated with this session are disconnected.
4. The `transcendence.sid` cookie is cleared.
5. The server returns an HTTP 204 response.

Logout affects only the session used to make the request, rather than all of the user's sessions.

**Account deletion**

Calling `DELETE /api/users/me` invalidates all sessions associated with the user, regardless of the device used to delete the account.

The account and all its sessions are deleted within a single PostgreSQL transaction, ensuring that both operations are atomic.

Sessions are identified by the `userId` field in their JSON data.

After account deletion, the `endSession()` function, defined in `src/auth/session.utils.ts`, handles:

- Destruction of the current session.
- Removal of the session cookie from the browser that made the request.

Any cookies retained on other devices no longer grant access to protected endpoints because the corresponding sessions have been deleted on the server.

Unlike logout, account deletion does not directly disconnect the associated sockets. The gateway disconnects them during its periodic session validity check, which runs every 30 seconds.

## 5. Route protection

`SessionGuard` protects endpoints that require authentication.

This guard checks for the user ID in the session:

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

**Unauthenticated session**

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

This error may be returned, for example, when:

- No valid session cookie is sent.
- The session has expired.
- The session has been destroyed.
- The session exists but contains no user ID.

`SessionGuard` only checks for `userId` in the session. It performs no additional check to verify that the user exists in the database.

**Authentication check**

The `GET /api/auth/me` endpoint retrieves the user associated with the current session.

This endpoint can be used to check authentication status when the application loads or after a server-initiated WebSocket disconnection.

## 6. Session secret management

The secret used to sign session IDs is retrieved from HashiCorp Vault using the following function:

```
getVaultSecret('session_secret')
```

At startup, the backend checks that this secret exists and contains at least 32 characters.

If this condition is not met, backend startup is aborted.

The secret ensures the integrity of session IDs. It is not used to encrypt data stored in PostgreSQL.

## 7. HTTPS, reverse proxy and CORS

**Reverse proxy**

Nginx terminates TLS and forwards requests to the various services.

| Path | Destination |
| --- | --- |
| `/` | Frontend |
| `/api/` | REST backend |
| `/socket.io/` | Socket.IO backend |
| `/uploads/` | Static files served by Nginx |

The frontend, REST API and WebSocket connections are thus accessible from the same public origin.

Among other headers, Nginx forwards the following header to the backend:

```
proxy_set_header X-Forwarded-Proto $scheme;
```

The backend is configured to trust one proxy hop:

```
app.getHttpAdapter().getInstance().set('trust proxy', 1);
```

This configuration allows Express to recognize an HTTPS request received via Nginx as secure, even when Nginx communicates internally with the backend over HTTP.

In particular, it ensures that cookies configured with `secure: true` work correctly.

Nginx allows TLS 1.2 and TLS 1.3.

**CORS**

The backend CORS configuration allows requests from the origin specified in the `CORS_ORIGIN` environment variable.

If this variable is absent, the default origin is `http://localhost:3000`.

The `credentials: true` option allows cookies in permitted CORS exchanges, subject to the browser's cookie transmission rules.

## 8. WebSocket integration

HTTP and WebSocket connections use the same session middleware.

`SessionIoAdapter` applies this middleware to Engine.IO requests to retrieve the session associated with the cookie sent during connection establishment.

**Connection authentication**

When establishing a WebSocket connection:

1. The request origin is checked against `WS_ALLOWED_ORIGINS`.
2. The middleware retrieves the session associated with the cookie.
3. The presence of `request.session.userId` is checked.
4. The user and session IDs are stored in `socket.data`.

A connection without an authenticated session is rejected with the `NOT_AUTHENTICATED` error.

**Connection invalidation**

The gateway maintains the mapping between WebSocket connections and their sessions.

Sessions associated with active connections are checked for validity periodically, every 30 seconds.

When a session becomes invalid, the associated sockets are disconnected.

Logout triggers this disconnection immediately, without waiting for the next periodic check.

The WebSockets & Realtime section describes connections, events and reconnection in detail.

# Authentication

Authentication uses server-side sessions and supports two login methods:

- Standard email and password authentication.
- OAuth 2.0 authentication with 42 as the provider.

The backend also allows users to link a 42 account to an existing Lauzanimo account.

Local passwords are hashed using Argon2id with a random salt before being stored in the database.

The Sessions and cookies section details how sessions, cookies and their invalidation work.

## 1. Registration

`POST /api/auth/register`

Creates a user account using personal information and a password.

**Authentication required:** No.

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

| Field | Type | Required | Constraints |
| --- | --- | --- | --- |
| `firstname` | string | Yes | Nonempty, up to 50 characters |
| `lastname` | string | Yes | Nonempty, up to 50 characters |
| `username` | string | Yes | 3 to 20 characters, ASCII letters, digits, hyphens and underscores |
| `email` | string | Yes | Valid, unique email address |
| `password` | string | Yes | 8 to 128 characters |
| `birthDate` | string | Yes | ISO 8601 date, minimum age of 18 |

The username must also be unique.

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

**Specifics**

- Data is validated before account creation.
- The password is hashed with Argon2id before storage.
- Neither the password nor its hash is ever included in the response.
- This endpoint's response excludes the email address.
- Registration does not automatically create an authenticated session.

**Possible errors**

| HTTP | Code | Description |
| --- | --- | --- |
| 400 | `FIRSTNAME_INVALID_TYPE` | Invalid first name type |
| 400 | `FIRSTNAME_REQUIRED` | First name required |
| 400 | `FIRSTNAME_TOO_LONG` | First name too long |
| 400 | `LASTNAME_INVALID_TYPE` | Invalid last name type |
| 400 | `LASTNAME_REQUIRED` | Last name required |
| 400 | `LASTNAME_TOO_LONG` | Last name too long |
| 400 | `USERNAME_INVALID_TYPE` | Invalid username type |
| 400 | `USERNAME_REQUIRED` | Username required |
| 400 | `USERNAME_INVALID_LENGTH` | Invalid username length |
| 400 | `USERNAME_INVALID_FORMAT` | Invalid username format |
| 400 | `EMAIL_REQUIRED` | Email required |
| 400 | `EMAIL_INVALID_FORMAT` | Invalid email format |
| 400 | `PASSWORD_INVALID_TYPE` | Invalid password type |
| 400 | `PASSWORD_REQUIRED` | Password required |
| 400 | `PASSWORD_TOO_SHORT` | Password too short |
| 400 | `PASSWORD_TOO_LONG` | Password too long |
| 400 | `BIRTHDATE_REQUIRED` | Date of birth required |
| 400 | `BIRTHDATE_INVALID_FORMAT` | Invalid date of birth format |
| 400 | `BIRTHDATE_TOO_YOUNG` | Minimum age of 18 |
| 409 | `EMAIL_ALREADY_EXISTS` | Email already in use |
| 409 | `USERNAME_ALREADY_EXISTS` | Username already in use |
| 409 | `UNIQUE_CONSTRAINT_VIOLATION` | Unique constraint violated |

## 2. Login

`POST /api/auth/login`

Authenticates a user with their email address and password.

**Authentication required:** No.

**Request body**

```
{
  "email": "alice@example.com",
  "password": "ExamplePassword123"
}
```

| Field | Type | Required | Constraints |
| --- | --- | --- | --- |
| `email` | string | Yes | Valid email address |
| `password` | string | Yes | Nonempty |

**Response - HTTP 200 OK**

No response body.

The server sends the `transcendence.sid` session cookie via the `Set-Cookie` header.

**Specifics**

- The user is looked up by email address.
- The supplied password is checked against the hash stored in the database.
- On success, the session is regenerated to prevent session fixation attacks.
- The user ID is stored in the new session.
- The session is saved before login is confirmed.
- Authenticated user information is available via `GET /api/auth/me`.

The same `INVALID_CREDENTIALS` error is returned in the following cases:

- The email address does not match any user.
- The password is incorrect.
- The account has no local password.

This uniform response avoids directly disclosing whether an account exists during a login attempt.

**Possible errors**

| HTTP | Code | Description |
| --- | --- | --- |
| 400 | `EMAIL_REQUIRED` | Email required |
| 400 | `EMAIL_INVALID_FORMAT` | Invalid email format |
| 400 | `PASSWORD_INVALID_TYPE` | Invalid password type |
| 400 | `PASSWORD_REQUIRED` | Password required |
| 401 | `INVALID_CREDENTIALS` | Incorrect email or password |

## 3. Retrieve the authenticated user

`GET /api/auth/me`

Retrieves information about the user associated with the current session.

**Authentication required:** Yes.

**Parameters:** None.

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

| Field | Type | Description |
| --- | --- | --- |
| `id` | string | User UUID |
| `username` | string | Username |
| `firstname` | string | First name |
| `lastname` | string | Last name |
| `birthDate` | string or null | Date of birth in ISO 8601 format |
| `avatar` | string or null | Profile image path |
| `bio` | string or null | Biography |
| `createdAt` | string | Account creation date in ISO 8601 format |
| `email` | string | Email address |

**Specifics**

- The user ID is retrieved from the session.
- No user ID is supplied in the request.
- The response includes the authenticated user's email address.
- Neither the password nor its hash is ever returned.
- The date of birth may be missing for an account created via OAuth.
- This endpoint uses the same data retrieval method as `GET /api/users/me`.
- It can also be used to check authentication status.

**Possible errors**

| HTTP | Code | Description |
| --- | --- | --- |
| 404 | `USER_NOT_FOUND` | User not found |

## 4. Logout

`POST /api/auth/logout`

Ends the current session.

**Authentication required:** No. This endpoint can be called even without an authenticated session, particularly to clear any residual session cookie.

**Request body:** None.

**Response - HTTP 204 No Content**

No response body.

**Specifics**

- The current session is destroyed on the server.
- WebSocket connections associated with this session are disconnected immediately.
- The `transcendence.sid` cookie is cleared from the browser.
- The user's other sessions are unaffected.

**Possible errors:** No additional custom errors.

## 5. Change password

`PATCH /api/auth/password`

Allows the authenticated user to change their local password.

**Authentication required:** Yes.

**Request body**

```
{
  "currentPassword": "ExamplePassword123",
  "newPassword": "NewExamplePassword456"
}
```

| Field | Type | Required | Constraints |
| --- | --- | --- | --- |
| `currentPassword` | string | Yes | Nonempty |
| `newPassword` | string | Yes | 8 to 128 characters |

**Response - HTTP 204 No Content**

No response body.

**Specifics**

- The user is identified by their session.
- The current password is verified before any change.
- The new password is hashed with Argon2id before storage.
- The current session remains valid after the change.
- The user's other sessions are not invalidated.
- Accounts without a local password cannot use this endpoint.
- No check requires the new password to differ from the old one.

**Possible errors**

| HTTP | Code | Description |
| --- | --- | --- |
| 400 | `CURRENT_PASSWORD_INVALID_TYPE` | Current password must be a string |
| 400 | `CURRENT_PASSWORD_REQUIRED` | Current password required |
| 400 | `PASSWORD_INVALID_TYPE` | Invalid password type |
| 400 | `PASSWORD_REQUIRED` | Password required |
| 400 | `PASSWORD_TOO_SHORT` | Password too short |
| 400 | `PASSWORD_TOO_LONG` | Password too long |
| 400 | `PASSWORD_NOT_SET` | No local password (42 OAuth) |
| 401 | `INVALID_CURRENT_PASSWORD` | Incorrect current password |

Validation errors for the new password are associated with the `newPassword` field.

## 6. Log in via 42 OAuth

`GET /api/auth/42`

Initiates an OAuth 2.0 authentication flow with 42 as the provider.

This endpoint supports both login to a Lauzanimo account already linked to a 42 identity and new account creation via OAuth.

**Authentication required:** No.

The OAuth login flow is intended for unauthenticated users. An authenticated session causes a conflict during callback processing.

**Parameters:** None.

**Response - HTTP 302 Found**

Redirect to the 42 OAuth authorization page:

`https://api.intra.42.fr/oauth/authorize`

**Parameters sent to the OAuth provider**

| Parameter | Value |
| --- | --- |
| `client_id` | OAuth application ID |
| `redirect_uri` | Environment-specific callback URI |
| `response_type` | `code` |
| `scope` | `public` |
| `state` | Random value generated by the backend |

**OAuth flow initialization**

The backend generates a `state` value from 32 random bytes encoded in hexadecimal.

The following information is stored in the session:

- `oauthState`: value used to validate the callback.
- `oauthMode` : `login`.
- `oauthRedirectUri`: selected callback URI.

Any `oauthLinkUserId` value from a previous attempt is removed.

The session is explicitly saved before redirecting to 42.

**Environment selection**

The callback URI is selected based on the request hostname.

| Hostname | Environment variable |
| --- | --- |
| `localhost` | `FT_CALLBACK_URL_LOCAL` |
| `lauzanimo.ch` | `FT_CALLBACK_URL_REMOTE` |

An unrecognized hostname or missing configuration prevents initialization of the OAuth flow.

**Possible errors**

| HTTP | Code | Description |
| --- | --- | --- |
| 500 | `OAUTH_NOT_CONFIGURED` | Missing server-side OAuth configuration |

## 7. Link a 42 account

`GET /api/auth/42/link`

Initiates linking a 42 identity to an existing Lauzanimo account.

Once linked, the user can log in to their Lauzanimo account via 42 OAuth while retaining their local password, if any.

**Authentication required:** Yes.

**Parameters:** None.

**Response - HTTP 302 Found**

Redirect to the 42 OAuth authorization page.

**OAuth flow initialization**

The redirect mechanism is identical to that of `GET /api/auth/42`, except for the following information stored in the session:

- `oauthMode` : `link`.
- `oauthLinkUserId`: ID of the currently authenticated user.

Storing this ID allows the callback to verify that the session still belongs to the user who initiated linking.

**Specifics**

- Linking requires an authenticated session.
- The owner must explicitly authorize use of the 42 identity.
- Linking does not create a new Lauzanimo account.
- The 42 profile data does not replace the existing Lauzanimo profile data.
- The local password and authenticated session are retained.
- A 42 identity cannot be linked to multiple Lauzanimo accounts.
- This endpoint cannot link a Lauzanimo account to a second 42 identity.

**Integration status**

This feature is implemented in the backend but is absent from the frontend interface in the current application version.

Linking therefore cannot be initiated from the user interface.

**Possible errors**

| HTTP | Code | Description |
| --- | --- | --- |
| 500 | `OAUTH_NOT_CONFIGURED` | Missing server-side OAuth configuration |

Errors related to linking itself are returned during OAuth callback processing.

## 8. 42 OAuth callback

`GET /api/auth/42/callback`

Processes the OAuth provider's response after the user grants or denies authorization.

The login and linking flows share this endpoint.

The endpoint is not protected by `SessionGuard`.

The callback directly checks session validity and authentication status based on the OAuth mode initialized.

**Query parameters**

| Parameter | Type | Required | Description |
| --- | --- | --- | --- |
| `state` | string | Yes | Verification value sent during initialization |
| `code` | string | Conditional | Authorization code provided by 42 on success |
| `error` | string | No | Any error returned by the OAuth provider |

The OAuth mode is retrieved from the session and is absent from the request parameters.

**OAuth attempt validation**

The backend retrieves the information stored in the session, then removes it and saves the session.

Consuming the OAuth information prevents subsequent reuse of the same attempt.

The backend then checks:

- That the `state` parameter is present and matches.
- That the stored callback URI is present.
- That the OAuth mode is valid (`login` or `link`).
- That the provider returned no error.
- That the authorization code is present.
- That the current session is compatible with the OAuth mode.

In `login` mode, no authenticated session may be active.

In `link` mode, the session must still belong to the user who initiated linking.

**Authorization code exchange**

The backend exchanges the authorization code for an access token at:

`POST https://api.intra.42.fr/oauth/token`

The following parameters are sent:

| Parameter | Value |
| --- | --- |
| `grant_type` | `authorization_code` |
| `client_id` | `FT_CLIENT_ID` |
| `client_secret` | `FT_CLIENT_SECRET` |
| `code` | Authorization code received |
| `redirect_uri` | URI stored during initialization |

The request uses the `application/x-www-form-urlencoded` format.

**42 profile retrieval**

The access token is used to retrieve the user profile from:

`GET https://api.intra.42.fr/v2/me`

It is sent via the `Authorization` header using the `Bearer` scheme.

The following information is extracted from the profile:

| 42 field | Lauzanimo field | Description |
| --- | --- | --- |
| `id` | `providerAccountId` | Unique ID of the 42 identity, converted to a string |
| `login` | `username` | Username |
| `email` | `email` | Email address |
| `first_name` | `firstname` | First name |
| `last_name` | `lastname` | Last name |

The `id`, `login` and `email` fields must be present and have the expected type.

An empty string is used for any missing or invalid first or last name.

The code exchange and profile retrieval requests each have a 10-second timeout.

**login mode - Existing account**

The backend looks for an OAuth link matching the `42` provider and the ID of the retrieved identity.

If a link exists, the corresponding Lauzanimo user is authenticated.

The session is regenerated, then the user ID is recorded and saved.

**login mode - New account**

If no OAuth link exists, the backend checks that no Lauzanimo account already uses the retrieved email address.

If the address is available:

- A new Lauzanimo account is created using the 42 profile information.
- An OAuth link is created for this account.
- Both operations run in a single PostgreSQL transaction.
- The session is regenerated and the user is authenticated.

The account is created without a local password or date of birth.

The minimum age check occurs when the date of birth is subsequently entered during a profile update.

If the email address already belongs to a Lauzanimo account, creation is rejected with the `OAUTH_EMAIL_ALREADY_REGISTERED` error.

Accounts are never automatically linked by email address.

**link mode - Link to an existing account**

The backend checks that the 42 identity is not already linked to a Lauzanimo account.

It also checks that the authenticated user has no existing link to the 42 provider.

If these conditions are met, a new OAuth link is created for the existing Lauzanimo account.

The user's session and password remain unchanged.

**Response - HTTP 303 See Other**

On success, the browser is redirected to the frontend.

| Mode | Destination |
| --- | --- |
| `login` | `/feed` |
| `link` | `/profile-student` |

No JSON success payload is returned.

For custom errors, the backend returns an HTTP response containing the corresponding error code in accordance with the general API format.

**Security and specifics**

- The `state` parameter protects the OAuth flow against CSRF attacks targeting the callback.
- Temporary OAuth flow information is stored on the server.
- Linking relies on the unique ID provided by 42 rather than the email address.
- The server uses the OAuth access token to retrieve the 42 profile.
- The access token is never sent to the frontend or stored in the session or database.
- Subsequent authentication within Lauzanimo uses a standard session regardless of the provider used.

**Functional limitation**

Because OAuth linking is absent from the frontend, users who already have a Lauzanimo account using their 42 email address cannot link it through the current interface.

An OAuth login attempt then returns the `OAUTH_EMAIL_ALREADY_REGISTERED` error if no link to this 42 identity exists.

**Possible errors**

| HTTP | Code | Description |
| --- | --- | --- |
| 401 | `OAUTH_INVALID_STATE` | Missing or invalid OAuth state |
| 401 | `OAUTH_ACCESS_DENIED` | User denied authorization |
| 401 | `OAUTH_PROVIDER_ERROR` | 42 returned another error |
| 401 | `OAUTH_MISSING_CODE` | No code received despite no error being reported |
| 401 | `OAUTH_LINK_SESSION_INVALID` | Invalid session |
| 401 | `OAUTH_TOKEN_EXCHANGE_FAILED` | Failed to exchange authorization code for a token |
| 401 | `OAUTH_PROFILE_FETCH_FAILED` | Unable to retrieve user profile from 42 |
| 409 | `OAUTH_SESSION_CONFLICT` | A Lauzanimo session is already authenticated during an OAuth login attempt |
| 409 | `OAUTH_ACCOUNT_ALREADY_LINKED` | Linking conflict |
| 409 | `OAUTH_ALREADY_LINKED` | Lauzanimo account already linked to a 42 account |
| 409 | `OAUTH_EMAIL_ALREADY_REGISTERED` | 42 email already belongs to a Lauzanimo account, linking required |
| 409 | `EMAIL_ALREADY_EXISTS` | Email already in use |
| 409 | `USERNAME_ALREADY_EXISTS` | Username already in use |
| 409 | `UNIQUE_CONSTRAINT_VIOLATION` | Unique constraint violated |
| 500 | `OAUTH_NOT_CONFIGURED` | Missing server-side OAuth configuration |
| 500 | `OAUTH_INVALID_RESPONSE` | Invalid OAuth server response |
| 500 | `OAUTH_INVALID_PROFILE` | Incomplete or invalid profile returned by 42 |
| 502 | `OAUTH_PROVIDER_UNAVAILABLE` | OAuth service unavailable |

# Users

The Users module lets users search for other users, view their profiles and manage their own account.

All endpoints require an authenticated session. Sensitive information, including the password, is never returned. The email address is included only in responses concerning the logged-in user's own profile.

## 1. Search for users

GET `/api/users`

Returns a paginated list of users, optionally filtered by username, first name or last name.

**Query parameters**

| Field | Type | Required | Constraints | Default |
| --- | --- | --- | --- | --- |
| `search` | string | No | Up to 50 characters | - |
| `take` | integer | No | 1 to 50 | 20 |
| `skip` | integer | No | Minimum 0 | 0 |

**Request body:** None.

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

**Specifics**

- The logged-in user is excluded from the results.
- Search supports partial, case-insensitive matches.
- Leading and trailing spaces are automatically trimmed from `search`.
- Without a search term, users are returned within the pagination limits.
- Results are sorted by `username` in ascending order.
- Returns `[]` if no user matches the search.
- The `avatar`, `bio` and `birthDate` fields may be `null`.

**Possible errors**

| HTTP | Code | Description |
| --- | --- | --- |
| 400 | SEARCH_INVALID_TYPE | Search term must be a string |
| 400 | SEARCH_TOO_LONG | Search term exceeds 50 characters |
| 400 | TAKE_INVALID_TYPE | The take parameter must be an integer |
| 400 | TAKE_TOO_SMALL | The take parameter is less than 1 |
| 400 | TAKE_TOO_LARGE | The take parameter exceeds 50 |
| 400 | SKIP_INVALID_TYPE | The skip parameter must be an integer |
| 400 | SKIP_NEGATIVE | The skip parameter is negative |

## 2. Retrieve my profile

GET `/api/users/me`

Returns the logged-in user's profile information, including their email address.

**Request body:** None.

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

**Specifics**

- The user ID is retrieved from the session.
- The response is identical to that of `GET /api/auth/me`.

**Possible errors**

| HTTP | Code | Description |
| --- | --- | --- |
| 404 | USER_NOT_FOUND | User not found |

## 3. Retrieve a user's profile

GET `/api/users/:id`

Returns a user's public information by ID.

**Path parameters**

| Field | Type | Description |
| --- | --- | --- |
| `id` | UUID | User ID |

**Request body:** None.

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

**Specifics**

- Users can view a profile without being friends with its owner.
- The email address is omitted.

**Possible errors**

| HTTP | Code | Description |
| --- | --- | --- |
| 400 | ID_INVALID_FORMAT | ID is not a valid UUID |
| 404 | USER_NOT_FOUND | User not found |

## 4. Update my profile

PATCH `/api/users/me`

Updates the logged-in user's profile information.

**Request body**

```
{
  "firstname": "Alice",
  "lastname": "Dupont",
  "username": "Alice42",
  "bio": "Bienvenue sur mon profil !"
}
```

| Field | Type | Required | Constraints |
| --- | --- | --- | --- |
| `firstname` | string | No | Nonempty, up to 50 characters |
| `lastname` | string | No | Nonempty, up to 50 characters |
| `username` | string | No | 3 to 20 characters, ASCII letters, digits, hyphens and underscores |
| `birthDate` | string | No | YYYY-MM-DD, minimum age of 18 |
| `bio` | string or null | No | Up to 300 characters |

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

**Specifics**

- Only the supplied fields are updated.
- The username is unique and case-insensitive.
- The date of birth can only be set if it is currently `null`. Once saved, it cannot be changed.
- The value `null` clears the biography.
- This endpoint cannot change the email address, password or avatar.
- The response contains the full updated profile.

**Possible errors**

| HTTP | Code | Description |
| --- | --- | --- |
| 400 | FIRSTNAME_INVALID_TYPE | Invalid first name type |
| 400 | FIRSTNAME_REQUIRED | First name cannot be empty |
| 400 | FIRSTNAME_TOO_LONG | First name exceeds 50 characters |
| 400 | LASTNAME_INVALID_TYPE | Invalid last name type |
| 400 | LASTNAME_REQUIRED | Last name cannot be empty |
| 400 | LASTNAME_TOO_LONG | Last name exceeds 50 characters |
| 400 | USERNAME_INVALID_TYPE | Invalid username type |
| 400 | USERNAME_REQUIRED | Username cannot be empty |
| 400 | USERNAME_INVALID_LENGTH | Username must contain 3 to 20 characters |
| 400 | USERNAME_INVALID_FORMAT | Username contains disallowed characters |
| 400 | BIRTHDATE_INVALID_FORMAT | Invalid date of birth format |
| 400 | BIRTHDATE_TOO_YOUNG | User must be at least 18 years old |
| 400 | BIO_INVALID_TYPE | Biography must be a string or null |
| 400 | BIO_TOO_LONG | Biography exceeds 300 characters |
| 409 | USERNAME_ALREADY_EXISTS | Username already in use |
| 409 | BIRTHDATE_ALREADY_SET | Date of birth already set |
| 409 | UNIQUE_CONSTRAINT_VIOLATION | Unique constraint violated |

## 5. Add or replace my avatar

POST `/api/users/me/avatar`

Saves a new profile photo for the logged-in user.

**Content-Type:** `multipart/form-data`

**Request body**

| Field | Type | Required | Constraints |
| --- | --- | --- | --- |
| `avatar` | file | Yes | One file, up to 10 MiB |

**Response - 200 OK**

Returns the full updated profile with the new value of the `avatar` field, using the same structure as `GET /api/users/me`.

**Specifics**

- The upload filter accepts only MIME types starting with `image/`, excluding SVG.
- No additional fields are allowed.
- The image is resized to 512 × 512 pixels using `cover` mode.
- Any existing avatar is replaced and the old file is deleted after the profile update.
- If the database update fails, the new file is deleted.

The Images section details image processing and storage.

**Possible errors**

| HTTP | Code | Description |
| --- | --- | --- |
| 400 | FILE_REQUIRED | No file supplied in the avatar field |
| 400 | INVALID_FILE_TYPE | File type not allowed |
| 400 | INVALID_UPLOAD | Invalid upload: incorrect field name, multiple files or additional fields |
| 404 | USER_NOT_FOUND | User not found |
| 413 | FILE_TOO_LARGE | File exceeds 10 MiB |

## 6. Delete my avatar

DELETE `/api/users/me/avatar`

Deletes the logged-in user's profile photo.

**Request body:** None.

**Response - 204 No Content**

No content returned.

**Specifics**

- The `avatar` field is reset to `null`.
- The corresponding file is deleted from storage.
- The endpoint also returns success if the user has no avatar.

**Possible errors**

| HTTP | Code | Description |
| --- | --- | --- |
| 404 | USER_NOT_FOUND | User not found |

## 7. Delete my account

DELETE `/api/users/me`

Permanently deletes the logged-in user's account.

**Request body:** None.

**Response - 204 No Content**

No content returned.

**Specifics**

- The ID of the account to delete is retrieved from the session.
- Associated data is deleted according to the cascading delete relationships defined in the Prisma schema, including pets, posts, comments, likes, friendships and linked OAuth accounts.
- Messages sent by the user and their conversation memberships are also deleted.
- The user's storage directory is deleted.
- The account and all its sessions are deleted from the database in a single transaction.
- The session cookie is cleared from the browser that made the request.
- The user is logged out on all devices. Remaining WebSocket connections are invalidated during the periodic session check.

**Possible errors**

| HTTP | Code | Description |
| --- | --- | --- |
| 404 | USER_NOT_FOUND | User not found |

# Friendships

Friend requests are managed separately from notifications. A friendship takes effect once the recipient accepts the request.

Declined or canceled requests are deleted from the database. Removing a friendship generates neither a notification nor a WebSocket event.

All dates are returned in ISO 8601 UTC format.

**IDs used**

| Action | ID to use | Parameter |
| --- | --- | --- |
| Send a request | User ID | `receiverId` |
| Accept a request | Request ID | `id` |
| Decline a request | Request ID | `id` |
| Cancel a request | Request ID | `id` |
| Retrieve friends | User ID | `id` |
| Remove a friend | User ID | `userId` |

**Important:** A friend request ID identifies the `Friendship` relationship rather than the user involved.

## 1. Send a friend request

POST `/api/friend-requests`

Sends a friend request to another user.

**Request body**

```
{
  "receiverId": "0203a552-87d5-4418-bb09-32efea1d6eaf"
}
```

| Field | Type | Required |
| --- | --- | --- |
| `receiverId` | UUID v4 | Yes |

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

**Specifics**

- The sender ID is retrieved from the session.
- The request is created with status `PENDING`.
- Both directions are checked for an existing relationship.
- Sending a request in the opposite direction does not automatically trigger acceptance.
- The `friendRequestChanged` event is sent to both users.
- No notification is created.

**Possible errors**

| HTTP | Code | Description |
| --- | --- | --- |
| 400 | RECEIVER_ID_REQUIRED | Missing recipient ID |
| 400 | RECEIVER_ID_INVALID | Invalid recipient UUID |
| 400 | CANNOT_FRIEND_YOURSELF | Friend request to oneself |
| 404 | USER_NOT_FOUND | User not found |
| 409 | ALREADY_FRIENDS | Users are already friends |
| 409 | FRIEND_REQUEST_ALREADY_EXISTS | A request is already pending |
| 409 | FRIENDSHIP_ALREADY_EXISTS | Relationship already exists or unique constraint conflict |

## 2. Retrieve friend requests

GET `/api/friend-requests`

Returns pending friend requests received and sent by the logged-in user.

**Request body:** None.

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

**Specifics**

- `received` contains incoming requests.
- `sent` contains outgoing requests.
- Only requests with status `PENDING` are returned.
- Each array is sorted by `createdAt` in descending order (most recent requests first).
- `requester` represents the sender of an incoming request.
- `receiver` represents the recipient of an outgoing request.
- The `id` field of each request identifies the relationship rather than a user.
- `avatar` may be `null`.
- If there are no requests, the corresponding arrays are empty.

Example with no pending requests:

```
{
  "received": [],
  "sent": []
}
```

**Possible errors:** No additional custom errors.

## 3. Accept a friend request

PATCH `/api/friend-requests/:id`

Accepts a friend request received by the logged-in user.

**Path parameters**

| Field | Type | Description |
| --- | --- | --- |
| `id` | UUID v4 | Friend request ID |

**Request body:** None.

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

**Specifics**

- Only the recipient can accept the request.
- The request must have status `PENDING`.
- Its status changes to `ACCEPTED`.
- The `updatedAt` date is automatically updated.
- The request no longer appears in `GET /api/friend-requests`.
- Both users appear in each other's friend lists.
- The `friendRequestChanged` event is sent to both users.
- A `FRIEND_ACCEPTED` notification is created for the original request sender.
- Both users can send each other private messages.

**Possible errors**

| HTTP | Code | Description |
| --- | --- | --- |
| 400 | FRIEND_REQUEST_ID_INVALID | Invalid request UUID |
| 403 | FRIEND_REQUEST_FORBIDDEN | Action not allowed on this request |
| 404 | FRIEND_REQUEST_NOT_FOUND | Friend request not found |
| 409 | FRIEND_REQUEST_NOT_PENDING | Request is not pending |
| 409 | FRIEND_REQUEST_NO_LONGER_PENDING | Request has since been modified or deleted |

## 4. Decline or cancel a friend request

DELETE `/api/friend-requests/:id`

Deletes a pending friend request.

**Path parameters**

| Field | Type | Description |
| --- | --- | --- |
| `id` | UUID v4 | Friend request ID |

**Request body:** None.

**Response - 204 No Content**

No content returned.

**Specifics**

- If the logged-in user is the sender, the action cancels the request.
- If the logged-in user is the recipient, the action declines the request.
- Both actions use the same endpoint.
- Only the two users involved can delete the request.
- The request must have status `PENDING`.
- The request is permanently deleted from the database.
- A new request can be sent later.
- The `friendRequestChanged` event is sent to both users.
- No notification is created.
- This endpoint cannot remove an accepted friendship.

**Possible errors**

| HTTP | Code | Description |
| --- | --- | --- |
| 400 | FRIEND_REQUEST_ID_INVALID | Invalid request UUID |
| 403 | FRIEND_REQUEST_FORBIDDEN | Action not allowed on this request |
| 404 | FRIEND_REQUEST_NOT_FOUND | Friend request not found |
| 409 | FRIEND_REQUEST_NOT_PENDING | Request is not pending |
| 409 | FRIEND_REQUEST_NO_LONGER_PENDING | Request has since been modified or deleted |

## 5. Retrieve a user's friend list

GET `/api/users/:id/friends`

Returns a user's friends along with their online status.

**Path parameters**

| Field | Type | Description |
| --- | --- | --- |
| `id` | UUID v4 | ID of the user whose friends are being retrieved |

**Request body:** None.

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

**Specifics**

- Users can retrieve their own friend list or another user's.
- Only relationships with status `ACCEPTED` are returned.
- Relationships are queried in both directions.
- Friends are sorted by relationship creation date in descending order.
- The `id` field contains the friend's ID.
- `avatar` may be `null`.
- `isOnline` indicates whether the friend has at least one active WebSocket connection.
- Returns `[]` if the user has no friends.

**Possible errors**

| HTTP | Code | Description |
| --- | --- | --- |
| 400 | USER_ID_INVALID | Invalid user UUID |
| 404 | USER_NOT_FOUND | User not found |

## 6. Remove a friend

DELETE `/api/friends/:userId`

Removes an existing friendship between the logged-in user and the specified user.

**Path parameters**

| Field | Type | Description |
| --- | --- | --- |
| `userId` | UUID v4 | ID of the friend to remove |

**Request body:** None.

**Response - 204 No Content**

No content returned.

**Specifics**

- The logged-in user's ID is retrieved from the session.
- The `userId` parameter identifies the friend rather than the relationship.
- Only relationships with status `ACCEPTED` can be removed.
- The relationship is looked up in both directions.
- The friendship is permanently deleted from the database.
- Both users disappear from each other's friend lists.
- A new friend request can be sent later.
- Conversation history remains accessible, but sending new messages is prohibited until the users become friends again.
- No notification or WebSocket event is sent upon removal.

**Expected frontend behavior**

Upon receiving a successful HTTP response, refresh the logged-in user's friend list and any UI elements that depend on this friendship.

By design, the other user receives no real-time notice of the removal. Their data will be refreshed on a subsequent REST fetch.

**Possible errors**

| HTTP | Code | Description |
| --- | --- | --- |
| 400 | USER_ID_INVALID | Invalid user UUID |
| 404 | FRIENDSHIP_NOT_FOUND | Friendship not found |

## 7. Real-time friend request updates

**`friendRequestChanged` event**

Triggered when a friend request is created, accepted, declined or canceled.

**Payload**

```
{}
```

**Listening for the event**

```
socket.on('friendRequestChanged', () => {
  // Refresh friend requests and friends
});
```

**Specifics**

- The event is sent to both users involved.
- All their connected tabs and devices receive the event.
- The payload is empty.
- The event specifies neither which request changed nor the nature of the change.
- Removing an accepted friendship does not trigger this event.

**Expected frontend behavior**

On receiving `friendRequestChanged`, refresh friend requests via:

`GET /api/friend-requests`

Since the event may also indicate request acceptance, refresh the logged-in user's friend list via:

`GET /api/users/:id/friends`

In particular, this refresh retrieves new friends' online status.

After WebSocket reconnection, resynchronize friend requests and the friend list via the REST endpoints.

## 8. Friends' online status

**Initial state - REST**

`GET /api/users/:id/friends`

Each friend returned by this endpoint has an `isOnline` field:

| Field | Type | Description |
| --- | --- | --- |
| `isOnline` | boolean | Indicates whether the user has at least one active WebSocket connection |

Partial example of a friend object:

```
{
  "id": "0203a552-87d5-4418-bb09-32efea1d6eaf",
  "username": "Bob",
  "isOnline": true
}
```

**`presenceChanged` event**

Triggered when a friend comes online or goes offline.

**Payload**

```
{
  "userId": "0203a552-87d5-4418-bb09-32efea1d6eaf",
  "isOnline": true
}
```

| Field | Type | Description |
| --- | --- | --- |
| `userId` | UUID v4 | ID of the user concerned |
| `isOnline` | boolean | New status |

**Listening for the event**

```
socket.on('presenceChanged', ({ userId, isOnline }) => {
  console.log(userId, isOnline);
});
```

**Specifics**

- The event is sent only to the user's accepted friends.
- A user is considered online as soon as their first WebSocket connection is established.
- Opening another tab or connecting another device triggers no new event if the user is already online.
- The user goes offline only when their last WebSocket connection closes.
- Accepting or removing a friendship does not directly trigger a `presenceChanged` event.

**Expected frontend behavior**

- Retrieve the initial state via the REST endpoint.
- Listen for `presenceChanged` to update statuses in real time.
- Identify the friend concerned using `userId`.
- Update their visual indicator without reloading the entire list.
- Share presence state across the parts of the application that use it.
- After WebSocket reconnection, resynchronize statuses via the friends REST endpoint.

**Viewing another user's friend list**

The `GET /api/users/:id/friends` endpoint also returns friends' online status when used to view another user's friend list.

However, `presenceChanged` events are sent only to direct friends of the user whose status changes.

Statuses displayed in another user's friend list may therefore lack real-time updates. A new REST request retrieves their current state.

The Messaging section details how online status is displayed in conversations.

# Pets

The Pets module supports creating, viewing, updating and deleting pet profiles and managing their avatars and photo galleries.

All endpoints require an authenticated session. All authenticated users can view profiles and galleries. Only the pet's owner can update or delete its profile and manage its images.

**Allowed species**

The possible values of the `species` field are defined by the `Species` enum:

| Value | Species |
| --- | --- |
| `DOG` | Dog |
| `CAT` | Cat |
| `BUNNY` | Rabbit |
| `HAMSTER` | Hamster |
| `GUINEAPIG` | Guinea pig |
| `MOUSE` | Mouse |
| `RAT` | Rat |
| `FISH` | Fish |
| `LIZARD` | Lizard |
| `SNAKE` | Snake |
| `TURTLE` | Turtle |
| `BIRD` | Bird |
| `OTHER` | Other |

## 1. Create a pet

POST `/api/pets`

Creates a pet profile associated with the logged-in user.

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

| Field | Type | Required | Constraints |
| --- | --- | --- | --- |
| `name` | string | Yes | Nonempty, up to 30 characters |
| `species` | Species | Yes | Value from the Species enum |
| `race` | string or null | No | Up to 50 characters |
| `birthDate` | string or null | No | YYYY-MM-DD, cannot be a future date |
| `bio` | string or null | No | Up to 300 characters |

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

**Specifics**

- The owner is automatically determined from the session.
- The `race`, `birthDate`, `bio` and `avatar` fields may be `null`.
- The avatar is added separately via the dedicated endpoint.

**Possible errors**

| HTTP | Code | Description |
| --- | --- | --- |
| 400 | PET_NAME_INVALID_TYPE | Name must be a string |
| 400 | PET_NAME_REQUIRED | Name missing or empty |
| 400 | PET_NAME_TOO_LONG | Name exceeds 30 characters |
| 400 | SPECIES_INVALID | Missing or unknown species |
| 400 | RACE_INVALID_TYPE | Breed must be a string or null |
| 400 | RACE_TOO_LONG | Breed exceeds 50 characters |
| 400 | BIRTHDATE_INVALID_FORMAT | Invalid date of birth format |
| 400 | BIRTHDATE_IN_FUTURE | Date of birth is in the future |
| 400 | BIO_INVALID_TYPE | Biography must be a string or null |
| 400 | BIO_TOO_LONG | Biography exceeds 300 characters |

## 2. Retrieve a pet's profile

GET `/api/pets/:id`

Returns information about a pet by ID.

**Path parameters**

| Field | Type | Description |
| --- | --- | --- |
| `id` | UUID | Pet ID |

**Request body:** None.

**Response - 200 OK**

Returns a pet object with the same structure as the response from `POST /api/pets`.

**Possible errors**

| HTTP | Code | Description |
| --- | --- | --- |
| 400 | ID_INVALID_FORMAT | ID is not a valid UUID |
| 404 | PET_NOT_FOUND | Pet not found |

## 3. Retrieve my pets

GET `/api/users/me/pets`

Returns the list of pets owned by the logged-in user.

**Request body:** None.

**Response - 200 OK**

Returns an array of pet objects following the structure defined in section 1.

**Specifics**

- Pets are sorted by creation date in ascending order.
- The list is unpaginated.
- Returns `[]` if the user has no pets.

**Possible errors**

No additional custom errors.

## 4. Retrieve a user's pets

GET `/api/users/:id/pets`

Returns the list of pets owned by a given user.

**Path parameters**

| Field | Type | Description |
| --- | --- | --- |
| `id` | UUID | User ID |

**Request body:** None.

**Response - 200 OK**

Returns an array of pet objects following the structure defined in section 1.

**Specifics**

- The user's existence is verified.
- Pets are sorted by creation date in ascending order.
- The list is unpaginated.
- Returns `[]` if the user has no pets.
- No friendship is required.

**Possible errors**

| HTTP | Code | Description |
| --- | --- | --- |
| 400 | ID_INVALID_FORMAT | ID is not a valid UUID |
| 404 | USER_NOT_FOUND | User not found |

## 5. Update a pet

PATCH `/api/pets/:id`

Updates information about a pet owned by the logged-in user.

**Path parameters**

| Field | Type | Description |
| --- | --- | --- |
| `id` | UUID | Pet ID |

**Request body**

```
{
  "name": "Milo",
  "bio": "Adore dormir au soleil et jouer."
}
```

| Field | Type | Required | Constraints |
| --- | --- | --- | --- |
| `name` | string | No | Nonempty, up to 30 characters |
| `species` | Species | No | Value from the Species enum |
| `race` | string or null | No | Up to 50 characters |
| `birthDate` | string or null | No | YYYY-MM-DD, cannot be a future date |
| `bio` | string or null | No | Up to 300 characters |

**Response - 200 OK**

Returns the updated pet object following the structure defined in section 1.

**Specifics**

- Only the owner can update the pet.
- Only the supplied fields are updated.
- The `race`, `birthDate` and `bio` fields can be reset to `null`.
- The date of birth can be changed multiple times.
- The avatar is updated via the dedicated endpoint.

**Possible errors**

| HTTP | Code | Description |
| --- | --- | --- |
| 400 | ID_INVALID_FORMAT | ID is not a valid UUID |
| 400 | PET_NAME_INVALID_TYPE | Name must be a string |
| 400 | PET_NAME_REQUIRED | Last name cannot be empty |
| 400 | PET_NAME_TOO_LONG | Name exceeds 30 characters |
| 400 | SPECIES_INVALID | Invalid species |
| 400 | RACE_INVALID_TYPE | Breed must be a string or null |
| 400 | RACE_TOO_LONG | Breed exceeds 50 characters |
| 400 | BIRTHDATE_INVALID_FORMAT | Invalid date of birth format |
| 400 | BIRTHDATE_IN_FUTURE | Date of birth is in the future |
| 400 | BIO_INVALID_TYPE | Biography must be a string or null |
| 400 | BIO_TOO_LONG | Biography exceeds 300 characters |
| 403 | PET_NOT_OWNER | Pet does not belong to the logged-in user |
| 404 | PET_NOT_FOUND | Pet not found |

## 6. Add or replace a pet's avatar

POST `/api/pets/:id/avatar`

Saves a new profile photo for a pet.

**Path parameters**

| Field | Type | Description |
| --- | --- | --- |
| `id` | UUID | Pet ID |

**Content-Type:** `multipart/form-data`

**Request body**

| Field | Type | Required | Constraints |
| --- | --- | --- | --- |
| `avatar` | file | Yes | One file, up to 10 MiB |

**Response - 200 OK**

Returns the updated pet object with the new value of the `avatar` field, following the structure defined in section 1.

**Specifics**

- Only the owner can change the avatar.
- The upload filter accepts MIME types starting with `image/`, excluding SVG.
- No additional fields are allowed.
- The image is resized to 512 × 512 pixels using `cover` mode.
- Any existing avatar is replaced and the old file is deleted after the database update.
- If the database update fails, the new file is deleted.

**Possible errors**

| HTTP | Code | Description |
| --- | --- | --- |
| 400 | ID_INVALID_FORMAT | ID is not a valid UUID |
| 400 | FILE_REQUIRED | No file supplied in the avatar field |
| 400 | INVALID_FILE_TYPE | File type not allowed |
| 400 | INVALID_UPLOAD | Incorrect field name, multiple files or additional fields |
| 403 | PET_NOT_OWNER | Pet does not belong to the logged-in user |
| 404 | PET_NOT_FOUND | Pet not found |
| 413 | FILE_TOO_LARGE | File exceeds 10 MiB |

## 7. Delete a pet's avatar

DELETE `/api/pets/:id/avatar`

Deletes a pet's profile photo.

**Path parameters**

| Field | Type | Description |
| --- | --- | --- |
| `id` | UUID | Pet ID |

**Request body:** None.

**Response - 204 No Content**

No content returned.

**Specifics**

- Only the owner can delete the avatar.
- The `avatar` field is reset to `null`.
- The corresponding file is deleted from storage.
- The endpoint also returns success if the pet has no avatar.

**Possible errors**

| HTTP | Code | Description |
| --- | --- | --- |
| 400 | ID_INVALID_FORMAT | ID is not a valid UUID |
| 403 | PET_NOT_OWNER | Pet does not belong to the logged-in user |
| 404 | PET_NOT_FOUND | Pet not found |

## 8. Add a photo to the gallery

POST `/api/pets/:id/photos`

Adds a photo to a pet's gallery.

**Path parameters**

| Field | Type | Description |
| --- | --- | --- |
| `id` | UUID | Pet ID |

**Content-Type:** `multipart/form-data`

**Request body**

| Field | Type | Required | Constraints |
| --- | --- | --- | --- |
| `photo` | file | Yes | One file, up to 10 MiB |

**Response - 201 Created**

Returns an object containing the following fields:

| Field | Type | Description |
| --- | --- | --- |
| `id` | UUID | Photo ID |
| `image` | string | Path to the saved image |
| `createdAt` | string | Creation date in ISO 8601 format |

**Specifics**

- Only the owner can add photos.
- The limit is 28 photos per pet, excluding the avatar.
- The upload filter accepts MIME types starting with `image/`, excluding SVG.
- No additional fields are allowed.
- The image is resized to fit within 1080 × 1080 pixels while preserving its aspect ratio, without upscaling.
- If database record creation fails, the saved file is deleted.
- The response excludes like information.

**Possible errors**

| HTTP | Code | Description |
| --- | --- | --- |
| 400 | ID_INVALID_FORMAT | ID is not a valid UUID |
| 400 | FILE_REQUIRED | No file supplied in the photo field |
| 400 | INVALID_FILE_TYPE | File type not allowed |
| 400 | INVALID_UPLOAD | Incorrect field name, multiple files or additional fields |
| 400 | PHOTO_LIMIT_REACHED | Limit of 28 photos reached |
| 403 | PET_NOT_OWNER | Pet does not belong to the logged-in user |
| 404 | PET_NOT_FOUND | Pet not found |
| 413 | FILE_TOO_LARGE | File exceeds 10 MiB |

## 9. Retrieve a pet's gallery

GET `/api/pets/:id/photos`

Returns the photos in a pet's gallery along with their like information.

**Path parameters**

| Field | Type | Description |
| --- | --- | --- |
| `id` | UUID | Pet ID |

**Request body:** None.

**Response - 200 OK**

Returns an array of objects containing the following fields:

| Field | Type | Description |
| --- | --- | --- |
| `id` | UUID | Photo ID |
| `image` | string | Path to the saved image |
| `createdAt` | string | Creation date in ISO 8601 format |
| `likeCount` | integer | Total number of likes |
| `likedByMe` | boolean | Indicates whether the logged-in user has liked the photo |

**Specifics**

- Photos are sorted by creation date in descending order, newest first.
- The gallery is unpaginated.
- Returns `[]` if the gallery is empty.
- The pet's avatar is excluded from the gallery.
- No friendship with the owner is required.

The Likes section details how likes are managed.

**Possible errors**

| HTTP | Code | Description |
| --- | --- | --- |
| 400 | ID_INVALID_FORMAT | ID is not a valid UUID |
| 404 | PET_NOT_FOUND | Pet not found |

## 10. Delete a photo from the gallery

DELETE `/api/pets/:id/photos/:photoId`

Deletes a photo from a pet's gallery.

**Path parameters**

| Field | Type | Description |
| --- | --- | --- |
| `id` | UUID | Pet ID |
| `photoId` | UUID | Photo ID |

**Request body:** None.

**Response - 204 No Content**

No content returned.

**Specifics**

- Only the pet's owner can delete the photo.
- The photo must belong to the pet specified in the URL.
- The corresponding file is deleted from storage after database deletion.
- Deletion cascades to the likes and notifications associated with the photo.

**Possible errors**

| HTTP | Code | Description |
| --- | --- | --- |
| 400 | ID_INVALID_FORMAT | Pet or photo ID is not a valid UUID |
| 403 | PET_NOT_OWNER | Pet does not belong to the logged-in user |
| 404 | PET_NOT_FOUND | Pet not found |
| 404 | PHOTO_NOT_FOUND | Photo does not exist or does not belong to the specified pet |

## 11. Delete a pet

DELETE `/api/pets/:id`

Permanently deletes a pet's profile.

**Path parameters**

| Field | Type | Description |
| --- | --- | --- |
| `id` | UUID | Pet ID |

**Request body:** None.

**Response - 204 No Content**

No content returned.

**Specifics**

- Only the owner can delete the pet.
- Deletion cascades to its gallery photos, their likes and associated notifications.
- The pet's storage directory, containing its avatar and photos, is deleted.
- Links between the pet and posts are removed without deleting the posts themselves.

**Possible errors**

| HTTP | Code | Description |
| --- | --- | --- |
| 400 | ID_INVALID_FORMAT | ID is not a valid UUID |
| 403 | PET_NOT_OWNER | Pet does not belong to the logged-in user |
| 404 | PET_NOT_FOUND | Pet not found |

# Posts

The Posts module supports creating, viewing and deleting posts and retrieving a personalized feed.

All endpoints require an authenticated session.

A post can contain text, an image or both. Only its author can delete it. The current API does not support editing an existing post or linking pets to it.

The corresponding sections detail how comments and likes are managed.

## 1. Create a post

POST `/api/posts`

Creates a post associated with the logged-in user.

**Content-Type:** `multipart/form-data`

**Request body**

| Field | Type | Required | Constraints |
| --- | --- | --- | --- |
| `content` | string | No | Up to 2000 characters |
| `image` | file | No | One file, up to 10 MiB |

At least one of the following must be supplied: nonempty text or an image.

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

**Specifics**

- The author is automatically determined from the session.
- Leading and trailing spaces are trimmed from the text.
- If the text is absent or empty after trimming, `content` is `null`.
- Only one image is allowed per post.
- The upload filter accepts MIME types starting with `image/`, excluding SVG.
- The image is resized to fit within 1080 × 1080 pixels while preserving its aspect ratio, without upscaling.
- The processed image dimensions are stored in the database.
- If there is no image, `image`, `imageWidth` and `imageHeight` are `null`.
- If database record creation fails after the image is saved, the post's storage directory is deleted.

**Possible errors**

| HTTP | Code | Description |
| --- | --- | --- |
| 400 | CONTENT_INVALID_TYPE | Content must be a string |
| 400 | CONTENT_TOO_LONG | Content exceeds 2000 characters |
| 400 | POST_EMPTY | Post contains neither text nor an image |
| 400 | INVALID_FILE_TYPE | File type not allowed |
| 400 | INVALID_UPLOAD | Incorrect field name, multiple files or additional fields |
| 413 | FILE_TOO_LARGE | File exceeds 10 MiB |

## 2. Retrieve the feed

GET `/api/posts`

Returns posts by the logged-in user and their friends.

**Query parameters**

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `cursor` | UUID v4 | No | ID of the last post on the previous page |

**Request body:** None.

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

**Specifics**

- Only posts by the logged-in user and friends whose friendship has status `ACCEPTED` are included.
- Posts are sorted by creation date descending, then by ID descending.
- Each page contains up to 20 posts.
- Without `cursor`, the first page is returned.
- The cursor must identify a post within the scope of the feed.
- `hasMore` indicates whether another page is available.
- `nextCursor` contains the ID of the last post returned if another page is available. Otherwise, its value is `null`.
- `likeCount` and `commentCount` represent the total like and comment counts.
- `likedByMe` indicates whether the logged-in user has liked the post.

If no posts are available, the response is:

```
{
  "posts": [],
  "nextCursor": null,
  "hasMore": false
}
```

**Possible errors**

| HTTP | Code | Description |
| --- | --- | --- |
| 400 | CURSOR_INVALID | Cursor is malformed, nonexistent or does not identify a post in the feed |

## 3. Retrieve a post

GET `/api/posts/:id`

Returns a post by ID.

**Path parameters**

| Field | Type | Description |
| --- | --- | --- |
| `id` | UUID | Post ID |

**Request body:** None.

**Response - 200 OK**

Returns a post object following the structure defined in section 1, with updated like and comment counts.

**Specifics**

- No friendship with the author is required.
- The `likedByMe` field is calculated for the logged-in user.
- The response excludes the comments themselves. They are available via `GET /api/posts/:id/comments`.

**Possible errors**

| HTTP | Code | Description |
| --- | --- | --- |
| 400 | ID_INVALID_FORMAT | ID is not a valid UUID |
| 404 | POST_NOT_FOUND | Post not found |

## 4. Retrieve a user's posts

GET `/api/users/:id/posts`

Returns a paginated list of posts by a given user.

**Path parameters**

| Field | Type | Description |
| --- | --- | --- |
| `id` | UUID | User ID |

**Query parameters**

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `cursor` | UUID v4 | No | ID of the last post on the previous page |

**Request body:** None.

**Response - 200 OK**

Returns an object with the same structure as the response from `GET /api/posts`:

- `posts`: array of posts.
- `nextCursor`: pagination ID or `null`.
- `hasMore`: indicates whether another page is available.

**Specifics**

- The user's existence is verified.
- No friendship with the author is required.
- Posts are sorted by creation date descending, then by ID descending.
- Each page contains up to 20 posts.
- The cursor must identify a post by the user specified in the URL.
- If no posts are available, `posts` contains an empty array, `nextCursor` is `null` and `hasMore` is `false`.

**Possible errors**

| HTTP | Code | Description |
| --- | --- | --- |
| 400 | ID_INVALID_FORMAT | ID is not a valid UUID |
| 400 | CURSOR_INVALID | Cursor is malformed, nonexistent or does not identify a post by the specified user |
| 404 | USER_NOT_FOUND | User not found |

## 5. Delete a post

DELETE `/api/posts/:id`

Permanently deletes a post.

**Path parameters**

| Field | Type | Description |
| --- | --- | --- |
| `id` | UUID | Post ID |

**Request body:** None.

**Response - 204 No Content**

No content returned.

**Specifics**

- Only the post's author can delete it.
- Database deletion cascades to associated images, comments, likes and notifications.
- The post's storage directory is deleted after database deletion.

**Possible errors**

| HTTP | Code | Description |
| --- | --- | --- |
| 400 | ID_INVALID_FORMAT | ID is not a valid UUID |
| 403 | POST_NOT_OWNER | Post does not belong to the logged-in user |
| 404 | POST_NOT_FOUND | Post not found |

# Comments

The Comments module supports adding, viewing and deleting comments on posts.

All endpoints require an authenticated session. No friendship with the post's author is required to view or add a comment. The current API does not support editing an existing comment.

Only the comment's author can delete it.

## 1. Add a comment

POST `/api/posts/:id/comments`

Adds a comment to an existing post.

**Path parameters**

| Field | Type | Description |
| --- | --- | --- |
| `id` | UUID | Post ID |

**Request body**

```
{
  "content": "Il est adorable !"
}
```

| Field | Type | Required | Constraints |
| --- | --- | --- | --- |
| `content` | string | Yes | Nonempty, up to 500 characters |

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

**Specifics**

- The comment's author is automatically determined from the session.
- Leading and trailing spaces are trimmed from the content.
- A comment containing only spaces is considered empty.
- Users can comment on their own posts.
- A notification of type `COMMENT` is generated for the post's author unless they also wrote the comment.
- The notification contains the IDs `postId` and `commentId`.

**Possible errors**

| HTTP | Code | Description |
| --- | --- | --- |
| 400 | ID_INVALID_FORMAT | ID is not a valid UUID |
| 400 | COMMENT_EMPTY | Comment missing or empty |
| 400 | CONTENT_INVALID_TYPE | Content must be a string |
| 400 | CONTENT_TOO_LONG | Content exceeds 500 characters |
| 404 | POST_NOT_FOUND | Post not found |

## 2. Retrieve comments on a post

GET `/api/posts/:id/comments`

Returns a paginated list of comments on a post.

**Path parameters**

| Field | Type | Description |
| --- | --- | --- |
| `id` | UUID | Post ID |

**Query parameters**

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `cursor` | UUID v4 | No | ID of the last comment on the previous page |

**Request body:** None.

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

**Specifics**

- The post's existence is verified.
- Comments are sorted by creation date ascending, then by ID ascending.
- Each page contains up to 20 comments.
- Without `cursor`, the first page is returned.
- The cursor must identify a comment on the specified post.
- `hasMore` indicates whether another page is available.
- `nextCursor` contains the ID of the last comment returned if another page is available. Otherwise, its value is `null`.

If the post has no comments, the response is:

```
{
  "comments": [],
  "nextCursor": null,
  "hasMore": false
}
```

**Possible errors**

| HTTP | Code | Description |
| --- | --- | --- |
| 400 | ID_INVALID_FORMAT | ID is not a valid UUID |
| 400 | CURSOR_INVALID | Cursor is malformed, nonexistent or does not identify a comment on the post |
| 404 | POST_NOT_FOUND | Post not found |

## 3. Delete a comment

DELETE `/api/posts/:id/comments/:commentId`

Permanently deletes a comment on a post.

**Path parameters**

| Field | Type | Description |
| --- | --- | --- |
| `id` | UUID | Post ID |
| `commentId` | UUID | Comment ID |

**Request body:** None.

**Response - 204 No Content**

No content returned.

**Specifics**

- The comment must belong to the post specified in the URL.
- Only the comment's author can delete it.
- The post's author cannot delete comments written by other users.
- Deletion cascades to notifications associated with the comment.

**Possible errors**

| HTTP | Code | Description |
| --- | --- | --- |
| 400 | ID_INVALID_FORMAT | Post or comment ID is not a valid UUID |
| 403 | COMMENT_NOT_OWNER | Logged-in user is not the comment's author |
| 404 | POST_NOT_FOUND | Post not found |
| 404 | COMMENT_NOT_FOUND | Comment does not exist or does not belong to the specified post |

# Likes

The Likes module supports adding and removing likes on posts and photos in pet galleries.

All endpoints require an authenticated session. No friendship with the post's author or pet's owner is required.

Users can like their own posts and photos of their own pets.

**Shared response structure**

Endpoints for adding and removing likes return the following structure:

| Field | Type | Description |
| --- | --- | --- |
| `liked` | boolean | Logged-in user's like status after the action |
| `likeCount` | integer | Total like count after the action |

## 1. Like a post

POST `/api/posts/:id/like`

Adds a like to a post for the logged-in user.

**Path parameters**

| Field | Type | Description |
| --- | --- | --- |
| `id` | UUID | Post ID |

**Request body:** None.

**Response - 200 OK**

```
{
  "liked": true,
  "likeCount": 5
}
```

**Specifics**

- A user can like a given post only once.
- If the logged-in user has already liked the post, no new like is created.
- A notification of type `POST_LIKE` is generated for the post's author only when a new like is created.
- The notification contains the ID `postId`.
- No notification is generated when users like their own posts.

**Possible errors**

| HTTP | Code | Description |
| --- | --- | --- |
| 400 | ID_INVALID_FORMAT | ID is not a valid UUID |
| 404 | POST_NOT_FOUND | Post not found |

## 2. Unlike a post

DELETE `/api/posts/:id/like`

Removes the logged-in user's like from a post.

**Path parameters**

| Field | Type | Description |
| --- | --- | --- |
| `id` | UUID | Post ID |

**Request body:** None.

**Response - 200 OK**

```
{
  "liked": false,
  "likeCount": 4
}
```

**Specifics**

- Only the logged-in user's like is removed.
- The endpoint also returns success if the user has not liked the post.
- Removing a like generates no notification.
- Any notification generated when the like was added is retained.

**Possible errors**

| HTTP | Code | Description |
| --- | --- | --- |
| 400 | ID_INVALID_FORMAT | ID is not a valid UUID |
| 404 | POST_NOT_FOUND | Post not found |

## 3. Like a pet photo

POST `/api/pets/:id/photos/:photoId/like`

Adds a like to a photo in a pet's gallery for the logged-in user.

**Path parameters**

| Field | Type | Description |
| --- | --- | --- |
| `id` | UUID | Pet ID |
| `photoId` | UUID | Photo ID |

**Request body:** None.

**Response - 200 OK**

```
{
  "liked": true,
  "likeCount": 3
}
```

**Specifics**

- The photo must belong to the pet specified in the URL.
- A user can like a given photo only once.
- If the logged-in user has already liked the photo, no new like is created.
- A notification of type `PET_PHOTO_LIKE` is generated for the pet's owner only when a new like is created.
- The notification contains the ID `petPhotoId`.
- No notification is generated when users like a photo of their own pet.

**Possible errors**

| HTTP | Code | Description |
| --- | --- | --- |
| 400 | ID_INVALID_FORMAT | Pet or photo ID is not a valid UUID |
| 404 | PET_NOT_FOUND | Pet not found |
| 404 | PHOTO_NOT_FOUND | Photo does not exist or does not belong to the specified pet |

## 4. Unlike a pet photo

DELETE `/api/pets/:id/photos/:photoId/like`

Removes the logged-in user's like from a photo in a pet's gallery.

**Path parameters**

| Field | Type | Description |
| --- | --- | --- |
| `id` | UUID | Pet ID |
| `photoId` | UUID | Photo ID |

**Request body:** None.

**Response - 200 OK**

```
{
  "liked": false,
  "likeCount": 2
}
```

**Specifics**

- The photo must belong to the pet specified in the URL.
- Only the logged-in user's like is removed.
- The endpoint also returns success if the user has not liked the photo.
- Removing a like generates no notification.
- Any notification generated when the like was added is retained.

**Possible errors**

| HTTP | Code | Description |
| --- | --- | --- |
| 400 | ID_INVALID_FORMAT | Pet or photo ID is not a valid UUID |
| 404 | PET_NOT_FOUND | Pet not found |
| 404 | PHOTO_NOT_FOUND | Photo does not exist or does not belong to the specified pet |

## 5. Managing likes

**Uniqueness**

Likes are stored in two separate Prisma models:

| Model | Unique constraint |
| --- | --- |
| `PostLike` | `authorId`, `postId` |
| `PetPhotoLike` | `authorId`, `petPhotoId` |

Unique constraints prevent a user from creating multiple likes on the same post or photo.

Adding a like uses `createMany` with `skipDuplicates: true`, while removal uses `deleteMany`.

Adding and removing likes are therefore idempotent operations.

**Retrieving like status**

Like information is included directly in responses from the following endpoints:

| Endpoint | Fields returned |
| --- | --- |
| GET `/api/posts` | `likedByMe`, `likeCount` |
| GET `/api/posts/:id` | `likedByMe`, `likeCount` |
| GET `/api/users/:id/posts` | `likedByMe`, `likeCount` |
| GET `/api/pets/:id/photos` | `likedByMe`, `likeCount` |

The `likedByMe` field represents the logged-in user's like status.

The endpoints for adding and removing likes use the `liked` field instead of `likedByMe`.

No dedicated endpoint retrieves the list of users who liked a post or photo.

**Notifications**

A notification is generated only when a new like is actually recorded and the user who liked the content differs from the recipient.

If a user removes a like and then likes the same content again, a new notification is generated.

Notifications are delivered via the system described in the Notifications section.

**Cascading deletion**

Deleting a post or photo deletes its associated likes.

Deleting a user account also deletes the likes added by that user.

The current API has no dedicated like system for comments, avatars or pet profiles.

# Images

Image management is centralized in `StorageService`. This service validates, resizes, converts, saves and deletes files.

Images are stored on the file system, while their paths are stored in the database.

## 1. Applicable endpoints

| Method | Endpoint | Field |
| --- | --- | --- |
| POST | `/api/users/me/avatar` | `avatar` |
| POST | `/api/pets/:id/avatar` | `avatar` |
| POST | `/api/pets/:id/photos` | `photo` |
| POST | `/api/posts` | `image` |

All upload endpoints require an authenticated session and use the `multipart/form-data` format.

The Users, Pets and Posts sections detail access requirements and responses for each endpoint.

## 2. File validation

Image validation occurs in two stages.

**Validation on receipt**

Files are received via Multer using `FileInterceptor` and the shared `imageUploadOptions` configuration.

The following restrictions apply:

- Maximum size of 10 MiB per file (10 485 760 bytes).
- One file per request.
- MIME type starting with `image/`.
- SVG format prohibited.
- No additional text fields for avatars or pet photos.
- One text field allowed for posts (`content`).

**Content validation**

`StorageService` uses the Sharp library to analyze file metadata and verify the actual format.

| Format | Allowed |
| --- | --- |
| JPEG | Yes |
| PNG | Yes |
| WebP | Yes |
| TIFF | Yes |
| AVIF (HEIF with AV1 compression) | Yes |
| HEIC (HEIF without AV1 compression) | No |
| GIF | No |
| SVG | No |
| Other formats | No |

A file with an accepted MIME type may therefore be rejected during content analysis.

Any error during image analysis or processing results in the `INVALID_FILE_TYPE` error.

## 3. Image processing

Sharp processes all images before they are saved.

Processing includes:

- Correcting orientation based on image metadata.
- Resizing according to image type.
- Converting to WebP at a quality setting of 80.

**Resize settings**

| Image type | Dimensions | Mode |
| --- | --- | --- |
| User avatar | 512 × 512 px | `cover` |
| Pet avatar | 512 × 512 px | `cover` |
| Pet photo | Up to 1080 × 1080 px | `inside` |
| Post image | Up to 1080 × 1080 px | `inside` |

The `cover` mode produces a square image by cropping as needed.

The `inside` mode preserves the image's aspect ratio within the maximum dimensions. The `withoutEnlargement: true` option prevents smaller images from being upscaled.

## 4. StorageService

The service centralizes image storage operations.

| Method | Description | Return value |
| --- | --- | --- |
| `saveImage()` | Processes and saves an image | Public image path |
| `saveImageWithSize()` | Processes and saves an image along with its final dimensions | `SavedImage` object |
| `remove()` | Deletes a file using its public path | `void` |
| `removeDir()` | Recursively deletes a directory | `void` |

The `saveImage()` method uses `saveImageWithSize()` internally but returns only the file's public path.

**SavedImage structure**

```
type SavedImage = {
  url: string;
  width: number;
  height: number;
};
```

The dimensions refer to the processed image rather than the original file.

**Post images**

Posts use `saveImageWithSize()` to retain the final dimensions of their images.

The following information is stored in the `PostImage` Prisma model:

- `image`: public image path.
- `width`: width in pixels.
- `height`: height in pixels.

API responses expose this information through the `image`, `imageWidth` and `imageHeight` fields.

If there is no image, all three fields are `null`.

Avatars and gallery photos use `saveImage()` and do not store image dimensions in the database.

## 5. Storage organization

**Root directory**

The `UPLOAD_DIR` environment variable defines the storage directory.

If this variable is unset, the service uses the `uploads` directory, resolved relative to the application's working directory.

In the Docker environment, the backend uses `/app/uploads`.

**Directory tree**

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

**File naming**

Each file receives a name generated using `randomUUID()` and the `.webp` extension.

The original name of the file uploaded by the user is discarded.

Required directories are created automatically when saving.

**Path security**

The internal `resolveInside()` method checks that each resolved path lies within the storage root directory.

In particular, this check prevents relative paths from escaping the upload directory.

## 6. Image access

Paths stored in the database use the public prefix `/uploads/`.

Example:

```
/uploads/users/90ac7969-f128-4a4b-8b29-79f75853cfbd/avatar/b5d8a2c1-4e63-4f90-8a12-7c3e6d9b2051.webp
```

Paths returned by the API are relative to the application domain.

**Shared Docker volume**

The backend and Nginx share the `uploads_data` volume.

| Service | Mount point | Access |
| --- | --- | --- |
| Backend | `/app/uploads` | Read and write |
| Nginx | `/var/www/uploads` | Read-only |

This volume preserves files independently of the container lifecycle.

**Serving images with Nginx**

Nginx serves images directly, bypassing NestJS controllers.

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

This configuration allows:

- Viewing images via their public paths.
- Disabling directory listing.
- Allowing only GET and HEAD methods.
- Disabling automatic browser content type detection via `nosniff`.
- An HTTP cache lifetime of 30 days.

**Access control**

Unlike upload and deletion endpoints, direct file access via `/uploads/` requires no authenticated session.

Anyone with an image's public path can access it as long as the file exists.

## 7. File lifecycle

**Adding an image**

The image is processed and saved before its path is stored in the database.

If the database operation fails, the relevant business service deletes the new file or the post's directory.

**Replacing an avatar**

When replacing an avatar:

1. The new file is processed and saved.
2. The avatar path is updated in the database.
3. The old file is deleted.

If the database update fails, the new file is deleted.

Each new avatar has a different path, preventing reuse of an older image cached under the same path.

**File deletion**

| Action | Item deleted |
| --- | --- |
| Avatar deletion | Avatar file |
| Pet photo deletion | Photo file |
| Pet deletion | Entire pet directory |
| Post deletion | Entire post directory |
| Account deletion | Entire user directory |

Files are deleted after the corresponding database operations.

The `remove()` method ignores missing paths and paths that do not start with `/uploads/`.

Deletion methods use the `force: true` option, which in particular prevents errors when the file or directory is already absent.

File system operations are outside database transactions.

## 8. Error handling

Upload errors are standardized by `UploadExceptionFilter`.

The `field` field depends on the endpoint: `avatar`, `photo` or `image`.

**Example response**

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

**Common errors**

| HTTP | Code | Description |
| --- | --- | --- |
| 400 | FILE_REQUIRED | Required file missing |
| 400 | INVALID_FILE_TYPE | Disallowed MIME type, unsupported actual format or image processing error |
| 400 | INVALID_UPLOAD | Incorrect field name, multiple files or additional fields |
| 413 | FILE_TOO_LARGE | File exceeds 10 MiB |

The `FILE_REQUIRED` error applies to endpoints for adding avatars and pet photos.

Images are optional for posts. If neither nonempty text nor an image is supplied, the `POST_EMPTY` error is returned.

The corresponding sections detail specific business logic errors, including ownership, resource existence and photo limit errors.

Internal errors when writing or deleting files on the file system have no custom error code in `StorageService`.

# Messaging

Conversations are private and limited to two users. Only friends can start a conversation and exchange messages. If a friendship is removed, the history remains accessible, but sending new messages is prohibited. All dates are returned in ISO 8601 UTC format.

## 1. Create or retrieve a conversation

POST`/api/conversations`

Creates a private conversation with a friend or returns the existing conversation between the two users.

**Request body**

```
{
  "receiverId": "0203a552-87d5-4418-bb09-32efea1d6eaf"
}
```

| Field | Type | Required |
| --- | --- | --- |
| `receiverId` | UUID v4 | Yes |

**Success - 201 Created (new conversation) or 200 OK (existing conversation)**

```
{
  "id": "95968c41-dcee-42e4-9251-5d760a62935e",
  "createdAt": "2026-11-30T21:29:00.000Z",
  "updatedAt": "2026-11-30T21:29:00.000Z"
}
```

**Specifics**

- `201`: a new conversation was created.
- `200`: a conversation already exists between the two users.
- The logged-in user's ID is retrieved from the session.
- The frontend need not check for an existing conversation before calling this endpoint.

**Possible errors**

| HTTP | Code | Description |
| --- | --- | --- |
| 400 | RECEIVER_ID_REQUIRED | Recipient ID required |
| 400 | RECEIVER_ID_INVALID | Recipient ID is not a valid UUID |
| 400 | CANNOT_MESSAGE_YOURSELF | Cannot create a conversation with oneself |
| 403 | NOT_FRIENDS | Users must be friends to exchange messages |
| 404 | USER_NOT_FOUND | User not found |
| 409 | CONVERSATION_CREATION_CONFLICT | Conversation creation failed after multiple attempts due to a concurrency conflict |

## 2. Retrieve my conversations

GET`/api/conversations`

Returns all conversations the logged-in user belongs to, including participants, their presence status and the last message in each conversation.

**Request body:** None.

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

**Specifics**

- Conversations are sorted by `updatedAt` in descending order (most recent first).
- `members` contains both participants, including the logged-in user.
- Each participant has an `isOnline` field of type `boolean | null`.
- Presence status is populated only for friends of the logged-in user.
- `lastMessage` is `null` if no message has been sent yet.
- `avatar` may be `null`.
- Returns `[]` if the user has no conversations.
- Conversations with former friends remain accessible, but their presence status is `null`.

**Possible errors:** No additional custom errors.

## 3. Retrieve a specific conversation

GET`/api/conversations/:id`

Returns information about a specific conversation.

**Path parameters**

| Field | Type | Description |
| --- | --- | --- |
| `id` | UUID v4 | Conversation ID |

**Request body:** None.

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

**Specifics**

- Same structure as an item returned by `GET /api/conversations`, but as a single object.
- Only participants can access the conversation.
- This endpoint does not return the full message history.
- The `isOnline` field follows the same visibility rules as in the conversation list.

**Possible errors**

| HTTP | Code | Description |
| --- | --- | --- |
| 400 | CONVERSATION_ID_INVALID | Conversation ID is not a valid UUID |
| 403 | CONVERSATION_FORBIDDEN | User is not a member of the conversation |
| 404 | CONVERSATION_NOT_FOUND | Conversation not found |

## 4. Retrieve messages in a conversation

GET `/api/conversations/:id/messages`

Returns a conversation's message history using cursor-based pagination.

**Path parameters**

| Field | Type | Description |
| --- | --- | --- |
| `id` | UUID v4 | Conversation ID |

**Query parameters**

| Field | Type | Required |
| --- | --- | --- |
| `cursor` | UUID v4 | No |

**Request body:** None.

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

**Specifics**

- Maximum of 50 messages per request.
- Without a cursor, returns the 50 most recent messages (or fewer).
- Messages on each page are sorted chronologically, oldest first.
- `members` contains only the IDs of both participants.
- `sender` identifies the user who sent the message.
- `hasMore` indicates whether older messages are available.
- `nextCursor` contains the cursor for loading the next page, or `null` if the entire history has been retrieved.
- If there are no messages, `messages` is `[]`, `nextCursor` is `null` and `hasMore` is `false`.

**How pagination works**

Example of a conversation containing 120 messages, numbered here to illustrate their chronological order.

1-20 / 21-70 / 71-120

Oldest - Newest

**Request 1 - Open chat**

Messages 71 to 120

hasMore: true · nextCursor: UUID of message 71

**Request 2 - Scroll up**

Messages 21 to 70

hasMore: true · nextCursor: UUID of message 21

**Request 3 - Scroll up**

Messages 1 to 20

hasMore: false · nextCursor: null

Initial load:

```
GET /api/conversations/:id/messages
```

Loading earlier messages:

```
GET /api/conversations/:id/messages?cursor=<nextCursor>
```

Messages retrieved on subsequent loads must be inserted **before** the messages already displayed, without replacing the existing history.

Stop issuing pagination requests when `hasMore` is `false`.

**Possible errors**

| HTTP | Code | Description |
| --- | --- | --- |
| 400 | CONVERSATION_ID_INVALID | Conversation ID is not a valid UUID |
| 400 | CURSOR_INVALID | Pagination cursor is malformed, nonexistent or does not identify a message in the relevant conversation |
| 403 | CONVERSATION_FORBIDDEN | User is not a member of the conversation |
| 404 | CONVERSATION_NOT_FOUND | Conversation not found |

## 5. Send a message

POST `/api/conversations/:id/messages`

Sends and saves a new message in an existing conversation.

**Path parameters**

| Field | Type | Description |
| --- | --- | --- |
| `id` | UUID v4 | Conversation ID |

**Request body**

```
{
  "content": "Coucou !"
}
```

| Field | Type | Required | Constraints |
| --- | --- | --- | --- |
| `content` | string | Yes | 1 to 2 000 characters after trimming |

**Response - 201 Created**

```
{
  "id": "2fa1cee8-3ee1-46ff-8819-ff5f6a9b437f",
  "content": "Coucou !",
  "sender": "90ac7969-f128-4a4b-8b29-79f75853cfbd",
  "time": "2026-11-30T21:29:30.098Z"
}
```

**Specifics**

- The sender ID is retrieved from the session. It must be omitted from the request body.
- Leading and trailing spaces are automatically trimmed from the message.
- Empty messages and messages containing only spaces are rejected.
- Both participants must still be friends.
- The conversation's `updatedAt` date is automatically updated.
- The response directly contains the saved message, which can be displayed without reloading the history.

**Possible errors**

| HTTP | Code | Description |
| --- | --- | --- |
| 400 | CONVERSATION_ID_INVALID | Conversation ID is not a valid UUID |
| 400 | MESSAGE_CONTENT_INVALID_TYPE | Message content must be a string |
| 400 | MESSAGE_CONTENT_REQUIRED | Message content is required and cannot be empty |
| 400 | MESSAGE_CONTENT_TOO_LONG | Message exceeds the 2 000-character limit |
| 403 | CONVERSATION_FORBIDDEN | User is not a member of the conversation |
| 403 | NOT_FRIENDS | Users must be friends to exchange messages |
| 404 | CONVERSATION_NOT_FOUND | Conversation not found |

## 6. Real-time messaging

**`newMessage` event**

Triggered when a new message is successfully saved via:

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

| Field | Type | Description |
| --- | --- | --- |
| `conversationId` | UUID v4 | Conversation ID |
| `message.id` | UUID v4 | Message ID |
| `message.content` | string | Message content |
| `message.sender` | UUID v4 | Sender ID |
| `message.time` | string | ISO 8601 UTC date |

**Listening for the event**

```
socket.on('newMessage', (payload) => {
  console.log(payload.conversationId);
  console.log(payload.message);
});
```

**Specifics**

- The event is sent to both participants, including the sender.
- All their connected tabs and devices receive the event.
- No other user receives the message.
- The message is saved in the database before being broadcast.
- The structure of `message` is identical to the REST POST response.

**Expected frontend behavior**

On receiving `newMessage`:

- Add the message to the corresponding conversation if displayed.
- Update the conversation's last message.
- Update the `updatedAt` date with `message.time`.
- Move the conversation to the top of the list if necessary.
- Refresh the conversation list if the incoming conversation is unknown.

**Beware of duplicates:** The sender receives both the HTTP POST response and the WebSocket event. Messages must be deduplicated by `id` regardless of arrival order.

**Messages received while offline**

Messages are saved even when the recipient is disconnected.

Missed WebSocket events are not automatically replayed on reconnection.

Use the REST endpoints to retrieve the history and synchronize conversations.

## 7. Managing the messaging badge

Private messages do not generate a `MESSAGE` notification. They have their own WebSocket event, `newMessage`, which can be used to display a badge on the messaging icon.

**Display conditions**

Since both sender and recipient receive the event, display the badge only if:

- `message.sender !== currentUserId`
- The relevant conversation is not currently open and visible.

**Suggested implementation**

A `Set` of unread conversation IDs can be maintained.

- Add the conversation ID to the `Set` when an incoming message meets the conditions above.
- Remove the ID from the `Set` when the corresponding conversation is open and visible.
- Display the badge while the `Set` is nonempty.

**Limitations**

The backend does not track message read status.

This solution is local to the frontend and does not automatically cover messages received while offline. Read status is not synchronized across devices.

## 8. Displaying online status

Participant presence status is included directly in the `isOnline` field of the `members` objects returned by the following endpoints:

- `GET /api/conversations`
- `GET /api/conversations/:id`

It is determined from friendships stored in the database and active WebSocket connections managed by `PresenceService`.

**Possible values**

| Value | Description |
| --- | --- |
| `true` | The participant is a friend with at least one active WebSocket connection. |
| `false` | The participant is a friend with no active WebSocket connection. |
| `null` | The participant is either someone outside the friend list or the logged-in user. |

**Status visibility**

In messaging endpoint responses, another participant's presence status is available only if a friendship with status `ACCEPTED` exists with the logged-in user.

When a friendship is removed, the conversation and its history remain accessible, but the former friend's presence status is `null` on subsequent REST requests.

**Retrieving status**

The other participant's status can be retrieved directly from the conversation data:

```
const otherMember = conversation.members.find(
  member => member.id !== currentUser.id
);

const isOnline = otherMember?.isOnline;
```

**Real-time updates**

The `presenceChanged` WebSocket event allows friends' presence status to be updated without another REST request.

```
{
  "userId": "0203a552-87d5-4418-bb09-32efea1d6eaf",
  "isOnline": true
}
```

The `userId` field identifies the participant whose status changed.

**Specifics**

- No additional request to the friends endpoint is required to retrieve participants' initial status.
- An authenticated HTTP session alone is insufficient to consider a user online.
- A user remains online as long as they have at least one active WebSocket connection.
- A status of `null` must be distinguished from a status of `false`.
- Removing a friendship triggers no WebSocket event. Status visibility is therefore reassessed the next time conversations are retrieved.
- After WebSocket reconnection, statuses can be resynchronized via the messaging REST endpoints.

The Friendships section documents the `presenceChanged` event in detail.

# WebSockets & Realtime

The backend uses Socket.IO to support real-time receipt of messages and notifications and real-time updates to friend requests and friends' online status.

WebSockets complement the existing REST endpoints without replacing them.

## 1. Connection

**Protocol:** Socket.IO

**Path:** `/socket.io/`

**Transport:** WebSocket only.

**Authentication:** `transcendence.sid` session cookie.

Frontend installation

```
npm install socket.io-client
```

Initialization

```
import { io } from 'socket.io-client';

const socket = io({
  transports: ['websocket'],
});
```

The connection uses the same origin as the frontend. The browser automatically sends the session cookie.

**Specifics**

- Establish the connection after authentication.
- Never send a token or user ID manually.
- Share a single Socket.IO instance per tab throughout the application.
- Multiple tabs or devices can be connected simultaneously.
- No manual room subscription is required.

## 2. Available events

| Event | Direction | Description |
| --- | --- | --- |
| `newMessage` | Server → Client | New message saved |
| `presenceChanged` | Server → Client | Friend's online status changed |
| `newNotification` | Server → Client | New notification |
| `friendRequestChanged` | Server → Client | Friend request changed |
| `connect` | Socket.IO | Connection established |
| `disconnect` | Socket.IO | Connection interrupted |
| `connect_error` | Socket.IO | Connection failed |

The frontend must never send business events via `socket.emit()`.

User actions continue to use REST endpoints.

## 3. Connection and session management

**Connection refused**

A connection without a valid session is rejected with the error:

`NOT_AUTHENTICATED`

```
socket.on('connect_error', (error) => {
  console.log(error.message);
});
```

An unauthorized origin can also cause a connection error.

**Voluntary disconnection**

On logout via `POST /api/auth/logout`, the backend automatically closes all WebSocket connections associated with the destroyed session.

The same user's other sessions remain connected.

**Session expiration**

The backend checks session validity every 30 seconds.

If a session becomes invalid, the associated connections are automatically closed.

**Server-initiated disconnection**

```
socket.on('disconnect', (reason) => {
  if (reason === 'io server disconnect') {
    // Check authentication via GET /api/auth/me
  }
});
```

If the server forces a disconnection:

- Check authentication via `GET /api/auth/me`.
- If the response is `401`, reset the authentication state and redirect to the login page.
- Avoid automatic reconnection loops.

**Network connection loss**

Socket.IO automatically handles reconnection attempts after a network interruption.

## 4. Initialization and reconnection

When initializing the application after authentication and after each WebSocket reconnection, synchronize data via the REST endpoints.

| Endpoint | Data |
| --- | --- |
| `GET /api/notifications` | Notifications and read status |
| `GET /api/friend-requests` | Friend requests |
| `GET /api/conversations` | Conversation list, participant presence status and latest messages |
| `GET /api/users/:id/friends` | Friend list and online status |
| `GET /api/conversations/:id/messages` | Messages in the currently displayed conversation, if any |
- WebSocket events missed during a disconnection are not automatically replayed.
- Deduplicate messages and notifications by `id` to avoid duplicates across REST and WebSocket.
- Global listeners must remain active across all authenticated pages, regardless of the page displayed.

## 5. Listener management

Avoid registering listeners multiple times during React renders.

Remove them when the relevant component unmounts.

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

Manage the Socket.IO connection globally to keep it active during navigation between authenticated pages.

## 6. Backend configuration

Required environment variable in `.env`:

```
WS_ALLOWED_ORIGINS=https://localhost:8443,https://lauzanimo.ch
```

This variable contains the origins allowed to establish a WebSocket connection.

## 7. REST / WebSocket responsibilities

| Action | Technology |
| --- | --- |
| Create a conversation | REST |
| Retrieve conversations | REST |
| Load message history | REST |
| Paginate messages | REST |
| Send a message | REST |
| Receive a new message in real time | WebSocket |
| Retrieve friends' initial status | REST |
| Update friends' status in real time | WebSocket |
| Manage friend requests | REST |
| Receive updates on friend request changes | WebSocket |
| Retrieve notifications | REST |
| Mark notifications as read | REST |
| Receive a new notification in real time | WebSocket |
| Resynchronize data after a disconnection | REST |

# Notifications

Notifications inform users of interactions involving their account, posts and pets.

Pending friend requests and private messages are handled separately in the Friendships and Messaging sections, respectively.

All dates are returned in ISO 8601 UTC format.

## 1. Retrieve my notifications

GET `/api/notifications`

Returns the logged-in user's notifications.

**Request body:** None.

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

**Notification structure**

| Field | Type | Description |
| --- | --- | --- |
| `id` | UUID v4 | Notification ID |
| `read` | boolean | Indicates whether the notification has been read |
| `type` | string | Notification type |
| `createdAt` | string | Creation date |
| `updatedAt` | string | Last modification date |
| `userId` | UUID v4 | Recipient ID |
| `actorId` | UUID v4 or null | ID of the user who performed the action |
| `postId` | UUID v4 or null | Relevant post ID |
| `petPhotoId` | UUID v4 or null | Relevant photo ID |
| `commentId` | UUID v4 or null | Relevant comment ID |
| `actor` | object or null | Information about the user who performed the action |
| `petPhoto` | object or null | Information identifying the relevant pet |

**Specifics**

- The logged-in user's ID is retrieved from the session.
- Notifications are sorted by `createdAt` in descending order (most recent first).
- Both read and unread notifications are returned.
- `read: false` indicates an unread notification.
- `read: true` indicates a read notification.
- `actorId` and `actor` may be `null`.
- Check that `actor` is not `null` before accessing its properties.
- `actor.avatar` may be `null`.
- Target fields depend on the notification type.
- Returns `[]` if the user has no notifications.
- A notification has the same structure as the payload of the `newNotification` WebSocket event.

**Possible errors:** No additional custom errors.

## 2. Mark a notification as read

PATCH `/api/notifications/:id/read`

Marks one of the logged-in user's notifications as read.

**Path parameters**

| Field | Type | Description |
| --- | --- | --- |
| `id` | UUID v4 | Notification ID |

**Request body:** None.

**Response - 204 No Content**

No content returned.

**Specifics**

- Only the notification recipient can perform this action.
- The notification's `read` field changes to `true`.
- The notification is retained.
- The endpoint also returns `204` if the notification has already been read.
- This action sends no WebSocket event.

**Expected frontend behavior**

Upon receiving a successful HTTP response, update the relevant notification's `read` field locally and refresh the unread notification count.

There is no need to reload the entire notification list after this action.

**Possible errors**

| HTTP | Code | Description |
| --- | --- | --- |
| 400 | NOTIFICATION_ID_INVALID | Notification ID is not a valid UUID v4 |
| 404 | NOTIFICATION_NOT_FOUND | Notification does not exist or does not belong to the logged-in user |

## 3. Mark all notifications as read

PATCH `/api/notifications/read-all`

Marks all of the logged-in user's notifications as read.

**Request body:** None.

**Response - 204 No Content**

No content returned.

**Specifics**

- The logged-in user's ID is retrieved from the session.
- All their unread notifications are marked as read.
- The notifications are retained.
- The endpoint also returns `204` if there are no unread notifications.
- This action sends no WebSocket event.

**Expected frontend behavior**

Upon receiving a successful HTTP response, update the `read` field of the relevant notifications in the frontend state and recalculate the unread notification count.

Account for any new notifications received simultaneously via WebSocket. If their read status is uncertain, resynchronize via `GET /api/notifications`.

**Possible errors:** No additional custom errors.

## 4. Notification types

| Type | Used | Meaning |
| --- | --- | --- |
| `FRIEND_ACCEPTED` | Yes | X accepted your friend request. |
| `POST_LIKE` | Yes | X liked your post. |
| `COMMENT` | Yes | X commented on your post. |
| `PET_PHOTO_LIKE` | Yes | X liked a photo of your pet. |
| `FRIEND_REQUEST` | No | Handled separately via `friendRequestChanged`. |
| `MESSAGE` | No | Handled separately via `newMessage`. |

The `FRIEND_REQUEST` and `MESSAGE` types are defined in the Prisma schema but are unused by current features.

The `actor` field, when it is not `null`, contains information about the user who performed the action.

The frontend can use the `type` field to determine the text, icon and destination associated with each notification.

**Specifics**

- Users receive no notifications for their own actions.
- Repeating a like generates no additional notification.
- Unliking leaves the existing notification intact.
- Liking again after unliking generates a new notification.
- Pending friend requests generate no notifications.
- Accepting a friend request generates a `FRIEND_ACCEPTED` notification for the original sender.
- Private messages do not generate a `MESSAGE` notification.
- Failure to create or broadcast a notification does not roll back the business operation that triggered it.

## 5. Real-time notifications

**`newNotification` event**

Triggered when the backend creates and broadcasts a new notification.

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

**Listening for the event**

```
socket.on('newNotification', (notification) => {
  console.log(notification);
});
```

**Specifics**

- The notification is saved in the database before being broadcast.
- The event is sent only to the notification recipient.
- The event is broadcast to all the recipient's connected tabs and devices.
- The payload has the same structure as an item returned by `GET /api/notifications`.
- A new notification initially has `read: false`.

**Expected frontend behavior**

On receiving `newNotification`:

- Add the notification to the existing list.
- Maintain descending creation date order.
- Refresh the unread notification count.
- Update the visual indicator for notifications.

Deduplicate notifications by `id`, particularly during REST synchronization.

There is no need to reload the entire list each time `newNotification` is received.

**Notifications received while offline**

Missed WebSocket events are not automatically replayed on reconnection.

After WebSocket reconnection, retrieve notifications via:

`GET /api/notifications`

Notifications saved in the database can thus still be retrieved even if their WebSocket event was missed.

## 6. Managing the unread notification count

The count equals the number of notifications whose `read` field is `false`.

**Suggested implementation**

```
const unreadCount = notifications.filter(
  notification => notification.read === false
).length;
```

Update the count:

- When notifications are first loaded.
- On receiving `newNotification`.
- After marking a notification as read.
- After marking all notifications as read.
- After resynchronizing via REST.

To prevent inconsistencies, it is recommended to derive the count from notification state instead of maintaining a separate counter.

If there are no unread notifications, hide the corresponding visual indicator.

The notification count is independent of the messaging badge and pending friend requests.

**Cross-device synchronization**

Actions that mark notifications as read trigger no WebSocket event.

Read status is saved in the database, but other tabs and devices are not automatically updated.

A new `GET /api/notifications` request resynchronizes their state.

## 7. Notification targets

Responses from `GET /api/notifications` and the `newNotification` WebSocket event contain the fields needed to identify a notification's target.

```
postId: string | null;
commentId: string | null;
petPhotoId: string | null;
petPhoto: { petId: string } | null;
```

**Navigation when a notification is clicked**

| Notification type | Fields to use | Destination |
| --- | --- | --- |
| `POST_LIKE` | `postId` | Relevant post |
| `COMMENT` | `postId`, `commentId` | Relevant post and comment |
| `PET_PHOTO_LIKE` | `petPhoto.petId`, `petPhotoId` | Pet profile and relevant photo |
| `FRIEND_ACCEPTED` | `actorId` | New friend's profile |

**Specifics**

- Target fields may be `null`.
- Check their values before redirecting.
- `actorId` represents the user who performed the action and may be `null`.
- `userId` represents the notification recipient.
- `id` is the ID of the notification itself.
- `petPhotoId` identifies the photo rather than the pet.
- `petPhoto.petId` is the pet ID.

## 8. Automatic notification deletion

When an entity associated with a notification is deleted, cascading deletion automatically removes the corresponding notification from the database.

This applies to:

- The associated post (`postId`).
- The associated comment (`commentId`).
- The associated pet photo (`petPhotoId`).
- The user who performed the action (`actorId`).
- The notification recipient (`userId`).

No specific WebSocket event is sent during this cascading deletion.

**Expected frontend behavior**

It is recommended to refresh the notification list each time the notification panel opens via:

`GET /api/notifications`

Replace the local list with the retrieved data, accounting for any notifications received simultaneously via WebSocket, then recalculate the unread notification count.

In particular, this refresh allows the frontend to:

- Remove notifications deleted by cascading deletion from the display.
- Retrieve any missing notifications.
- Resynchronize read statuses changed from another tab or device.

If a target is no longer accessible at navigation time, handle the error returned by the relevant endpoint and refresh the notification list if necessary.