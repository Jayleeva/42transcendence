*This project has been created as part of the 42 curriculum by cyglardo, llabatut, mlaffita, mrosset, mtaramar.*

# Description
## What was asked
Create a web app that can handle multiple clients at a time.

Its exact form and purpose was up to us.

(Proposition : The goal of ft_transcendence is to design and develop a full-stack web application capable of handling multiple simultaneous users, while meeting a set of technical and functional requirements defined by the 42 curriculum.

The concept, architecture and features of the application were chosen by the team.)

## What we did
A social platform to share pictures of 42 students' pets.

(Proposition : Lauzanimo is a social networking platform dedicated to the pets of 42 students.

Users can create personal profiles, register their pets, share pictures and posts, interact through likes and comments, add friends and communicate through real-time private messaging.

The project also integrates secure session-based authentication, OAuth 2.0 authentication through 42, a custom design system, multilingual support and server-side image processing.)

# Instructions
Make sure you have Google Chrome installed. This project isn't fully compatible with other browsers.

Clone this repository:
```
git clone git@github.com:Jayleeva/42transcendence
```
Make sure you're in the local repository. 
```
cd 42transcendence
```
Compile and launch it with:
```
make
```



# Resources
## Traditional sources
### Frameworks choice
- https://rikkeisoft.com/blog/web-development-frameworks/

### How to use the frameworks
- https://nextjs.org/docs
- https://nextjs.org/learn/dashboard-app

### Tools
- https://socket.io/fr/get-started/chat
- https://brm.io/matter-js/
- https://ably.com/topic/socketio-vs-websocket
- https://openclassrooms.com/en/courses/1733551-gerez-votre-serveur-linux-et-ses-services/5236081-mettez-en-place-un-reverse-proxy-avec-nginx

### Database
- https://www.postgresql.org/docs/16/index.html
- https://www.prisma.io/docs/orm/v7

### Github remote
- https://docs.github.com/en/get-started/git-basics/managing-remote-repositories

### HashiCorp Vault
- https://developer.hashicorp.com/hcp/docs

### Support for multiple languages
- https://next-intl.dev/docs/getting-started

## AI use
AI was heavily used to understand HashiCorp Vault, how it works, and most importantly, how to implement it. Once this became clearer, we rewrote our own code and used more traditional sources such as the official documentation to make sure we did understand it properly.

AI was also used as a technical assistant during development, particularly for exploring technical solutions, understanding concepts, reviewing code, debugging and troubleshooting. It also assisted with the writing, structuring and english translation of the API documentation.

Technical decisions, code integration and functional testing remained the responsibility of the developers.

# Team Information
|Student|Role|Brief description|
|---|---|---|
|cyglardo|Product Owner|Defines the product vision, prioritizes features, and ensures the project meets user needs.|
|llabatut|Tech Lead|Oversees technical decisions and architecture.|
|mlaffita|Lead UI/UX|Insures the product's aesthetic, accessibility and responsivity.|
|mrosset|Project manager|Facilitates team coordination and removes obstacles.|
|mtaramar|Security Lead|Insures data protection, manages permissions and prevents failures.|

# Project Management
## Tasks distribution
We "created" additional roles so that everyone had a title instead of just 3.

Everyone assessed which position they were willing to assume and voted for their favorite and second choice.

## Tools
- Miro
- Notion

## Communication medium
Discord server.

# Technical Stack
|Feature|Techno|Reason|
|---|---|---|
|Frontend|NextJS|Easier for beginners than Angular and more modern than React; works with Tailwind CSS; uses Typescript. (Proposition : Provides a structured React framework with TypeScript and Tailwind CSS support.)|
|Backend|NestJS|Has similarities with C++; facilitates auth, upload and websockets; uses Typescript. (Provides a modular architecture with TypeScript and simplifies the implementation of REST APIs, authentication, file uploads and WebSockets.)|
|Database|PostgreSQL|Well documented and more suited than MySQL for what we chose to do. (Proposition : Well documented and suited to the relational structure of our application.)|
|Styling solution|Tailwind CSS|Allows to inject styling in a readable way, avoiding multiple files.|
|ORM|Prisma|Facilitates relation between backend and DB.|
|Containers|Docker|Familiar and works fine.|
|Vault|HashiCorp|The only vault accepted by the subject.|
|Real-time communication|Socket.IO|Enables real-time messaging, notifications and online presence.|
|Image processing|Sharp|Validates, resizes and converts uploaded images to WebP.|
|Internationalization|next-intl|Provides multilingual support within Next.js.|

# Database Schema
The application uses PostgreSQL as a relational database, managed through Prisma ORM.
The database is structured around several main entities:
  - Users and authentication: user profiles, OAuth accounts and two-factor authentication.
  - Pets: pet profiles, photos and ownership.
  - Social interactions: friendships, posts, comments and likes.
  - Messaging: conversations, conversation members and private messages.
  - Notifications and achievements: user notifications and earned achievements.

The schema includes one-to-one, one-to-many and many-to-many relationships. UUIDs, primary and foreign keys, unique constraints and cascading deletions are used to ensure data integrity and consistency.

The following Entity-Relationship Diagram (ERD) illustrates the database structure, including tables, relationships, key fields and data types.

# Features List

(Proposition : préciser entre parenthèses le rôle de chacun pour les fonctionnalités sur lesquelles plusieurs personnes ont travaillé (backend, frontend, database, etc.), afin de mieux refléter la répartition des contributions et de faciliter la lecture pour les évaluateurs.)
|Feature|Student|Brief description|
|---|---|---|
|WAF|mtaramar||
|Vault|cyglardo|The secrets are centralized, isolated and encrypted for max. security.|
|ORM|mrosset|The database is migrated easily through Prisma.|
|Authentication|cyglardo, llabatut, mlaffita, mrosset, mtaramar|Users must use valid credentials in order to log in. They can create an account in order to do so.|
|RemoteAuth|llabatut|Users can log in using their 42 account through OAuth 2.0|
|Session management| |User authentication is maintained through server-side sessions and secure cookies.|
|Disconnection|cyglardo, llabatut, mlaffita, mrosset, mtaramar|Users can log out.|
|Profile page|cyglardo, llabatut, mlaffita, mrosset, mtaramar|Users can view profiles and edit their own. They can upload an avatar.|
|Password management| |Users can change their password from their account settings.|
|User search| | Users can search for other users by username, first name or last name.
|Friends requests|cyglardo, llabatut, mlaffita, mrosset, mtaramar|Users can send, accept, decline and cancel friend requests.|
|Friends system| |Users can manage their friendships, view their friends list and remove existing friends.
|Online presence| |Users can see their friends' online status in real time.|
|Private messages|cyglardo, llabatut, mlaffita, mrosset, mtaramar|Users can exchange private messages with their friends in real time and access their conversation history.|
|Real-time communication| |WebSockets enable instant messaging, notifications, friendship updates and online presence.|
|Pet profiles|cyglardo, llabatut, mlaffita, mrosset, mtaramar|Users can create and edit profiles for their pets on their own profile. They can upload avatars for each pets.|
|Gallery|cyglardo, llabatut, mlaffita, mrosset, mtaramar|	Users can upload, view, like and delete pictures in their pets' galleries,|
|Post|cyglardo, llabatut, mlaffita, mrosset, mtaramar|Users can create posts, with or without pictures.|
|Comment|cyglardo, llabatut, mlaffita, mrosset, mtaramar|Users can comment posts.|
|Like|cyglardo, llabatut, mlaffita, mrosset, mtaramar|Users can like/unlike posts and gallery pictures.|
|Feed|cyglardo, llabatut, mlaffita, mrosset, mtaramar|Users can view their own and their friends' latest posts.|
|Pagination| |Posts, comments and messages are loaded progressively .
|Image upload and processing| |Uploaded images are validated, resized and converted to WebP on the server.|
|Data deletion|cyglardo, llabatut, mlaffita, mrosset, mtaramar|Users can delete their profile, their avatar, their pets, their gallery photos, their posts, their comments.|
|Notifications|cyglardo, llabatut, mlaffita, mrosset, mtaramar|Users receive real-time notifications for likes, comments and accepted friend requests.|
|Notification management| |Users can mark individual notifications or all notifications as read.|
|Toast notifications| |Users receive visual feedback on their actions.|
|Backbutton|cyglardo, mlaffita|Users can retrace their route on the app via a backbutton.| !!!
|Footer|mlaffita|Users can read the politics and general conditions, get info on the team and on how to contact them, from anywhere in the app.|
|Translation|mrosset|Users can display the app in French, English, and German.|

# Modules 
|Module type|Module|Student(s)|Points|
|---|---|---|---|
|Web|Use a framework for both the frontend and backend|cyglardo, llabatut, mlaffita, mrosset, mtaramar|2|
|Web|Implement Websockets|llabatut|2|
|Web|Allow users to interact with other users|cyglardo, llabatut, mlaffita, mrosset, mtaramar|2|
|Web|Notification system|cyglardo, llabatut, mlaffita|1|
|Web|ORM for database|mrosset|1|
|Web|Custom-made design system|mlaffita, cyglardo|1|
|Web|(File upload and management system)|cyglardo, llabatut, mlaffita, mrosset, mtaramar|1| * pas vraiment fileupload, plutôt custom imageupload *
|Accessibility and Internationalization|Support for multiple languages|mrosset|1|
|Accessibility and Internationalization|(Support for additional browsers)|mlaffita|1|
|User management|Standard user management and authentication|cyglardo, llabatut, mlaffita, mrosset, mtaramar|2|
|User management|Remote authentication|llabatut|1|
|Cybersecurity|Implement WAF/ModSecurity (hardened) + HashiCorp Vault for secrets|cyglardo, mtaramar|2|
|Module of choice|Gallery|cyglardo, llabatut, mlaffita, mrosset, mtaramar|1|
|Module of choice|Post|cyglardo, llabatut, mlaffita, mrosset, mtaramar|1|
|Module of choice|Notifications|cyglardo, llabatut, mlaffita, mrosset, mtaramar|1|
|**Total points**| | |**17**| 

## Justification
Using frameworks is the professionnal way of doing things: we "loose" some time understanding how it works, but we gain time by not having to reinvent what was already invented. We did use Next.js for the front and Nest.js for the back.

(Proposition : Using frameworks allowed us to benefit from established tools and focus on the application's functionality rather than reinventing existing solutions. We chose Next.js for the frontend and NestJS for the backend, providing a structured full-stack architecture based on TypeScript.)

Using WebSockets allows for instant updates, which are particularly relevant for a social platform. Our application uses Socket.IO to provide real-time private messaging, notifications, friendship updates and online presence. Connections are authenticated through the same server-side sessions as the REST API, and events are broadcast to the relevant users.

User interactions is mandatory for a "social" platform. Our users can indeed chat which each other (as long as they're friends), view each other's profiles, and add each other as friend.

(Proposition : User interactions are essential to a social platform. Our users can view each other's profiles, manage friendships, exchange private messages, share posts and interact through likes and comments.)

We first understood the notification system as "notify users when other users did something related to them", which we implemented using websockets, as it makes sense for a social platform. We later realized that what the module intended was toast notifications. We do have some toast notifications: confirmations that modifications of profiles (users' and pets') have been saved. Right now, we don't have toast notifications for creation and deletion: we intend to make some for the creation and deletion of posts. !!!

Using an ORM actually simplifies the management of the database and is more professionnal. We did use Prisma.

Making our own components made sense for two reasons: for its learning value and its reusability. We did follow a graphic chart that includes a color palette and a typography(!!! est-ce qu'on devait faire nos propres fonts?); the icons used all come from the same library (!!! est-ce qu'on devait les faire nous?). We did create more than 10 reusable components (!!!). We also made custom illustrations for some pages (404, 400, contact !!!). 

Since the goal of our platform is the sharing of pets' pictures, a file upload and management system was mandatory. Even if we don't allow for any type of files to be uploaded, we do offer the possibility to upload pictures. The pictures are validated by both client and server sides (!!!), there's a preview, the upload is fast enough that there's no need for a progress indicator, there's a max size at 10 mb, the pictures are passed through Sharp in order to both avoid fake files and erase metadata, they're given an uuid, they're stored in a dedicated volume only accessible to the backend, and only their owners can delete them.

(Proposition : Since the goal of our platform is to share pictures of pets, an image upload and management system was essential. Uploaded images are validated on the server, with a maximum file size of 10 MiB. Sharp is used to validate image formats, resize images, remove metadata and convert them to WebP. Each image is assigned a unique UUID-based filename and stored in a dedicated Docker volume, with read-only access for Nginx. Only authorized owners can delete their images.)

Supporting multiple languages allows for a bigger audience, which makes sense for a social platform. We followed the i18n method, using next-intl for the translations so that the website can be displayed in French, English, or German.

Same for the support for additionnal browsers. Using frameworks greatly simplified this, as the responsive aspect is handled by them directly.

Having standard user management and authentication is mandatory for a social platform. Our website is indeed accessible only through authentication, either by creating an account directly on it and login with that, or by using the remote authentication from 42. If not authenticated, each API call will end up with a 401 status and redirect on the login page. Users can update their profile, upload an avatar, add each other as friends and see each other's online status, and they have a profile page displaying the information they gave.

(Proposition : Standard user management and authentication are essential to a social platform. Users can create an account and log in using their credentials or their 42 account. Passwords are hashed using Argon2id, and authentication relies on server-side sessions stored in PostgreSQL and secure HTTP-only cookies.

Protected API endpoints require an authenticated session and return a 401 Unauthorized response otherwise. Users can manage their profiles, change their password if they have a password-based account, upload an avatar, manage friendships and view their friends' online status.)

Remote authentication made sense for our project, since we're targetting 42's students. We did implement it.

(Proposition : Remote authentication made sense for our project since it targets 42 students. We integrated the 42 OAuth 2.0 authorization code flow, allowing users to authenticate using their existing 42 account without providing their 42 credentials to our application.)

We chose to use WAF and HashiCorp Vault in order to get more familiar with professional ways of protecting webapps, and in a concern to protect our users' data. All environment variable, secret or not, are injected into Vault during the building phase, and the file that was read in order to do that is then deleted and never, ever pushed on git. Special credentials are created strictly for the services that need to access them: here, only the backend. The certificate and its key are created by Vault and only Nginx is given access to it. WAF is implemented (!!!).

We know that we can't pretend to the "File upload" minor module, however, we consider that our "gallery" feature is close enough: users can upload public pictures, which are validated by both client and server sides (!!!), there's a preview, the upload is fast enough that there's no need for a progress indicator, there's a max size at 10 mb, the pictures are passed through Sharp in order to both avoid fake files and erase metadata, they're given an uuid, they're stored in a dedicated volume only accessible to the backend, and only their owners can delete them. Plus, people can like the pictures. We think it deserves 1 point.

In our understanding, there was no offered module that encapsulated the "post" feature. Our users can create posts, either simple texts or captioned pictures, and share them on the platform for their friends to see on their feed, or anyone on their profile page. People can like and comment those. We see it as a minor module, worth 1 point.

We also understood that there was no offered module specifically for notifications as we made them. We do have the toasts ones, but in addition to that, we implemented notifications for likes, comments, and friend requests - using websockets, as it made sense for a social platform. We think it is worth 1 point.

(Proposition : In addition to toast notifications, we implemented a persistent notification system for social interactions, including post likes, pet photo likes, comments and accepted friend requests. Notifications are stored in the database and delivered in real time through WebSockets. Users can retrieve their notification history and mark notifications as read individually or collectively.)

## How each was implemented

We chose `next-intl` because it integrates easily with `Next.js` and supports both Server and Client Components. It also provides pluralization, dynamic translations and locale management.

### Backend framework and REST API

The backend is built with NestJS and organized into modules, controllers and services to separate responsibilities. REST endpoints handle client requests, DTOs ensure input validation, and guards restrict access to authenticated users.

The API uses standardized error codes, HTTP status codes and structured JSON responses to ensure consistent communication between the frontend and backend.

### Authentication and user management

Authentication relies on `express-session` and `connect-pg-simple`, with sessions stored in PostgreSQL. Session identifiers are transmitted through secure, HTTP-only cookies with the SameSite attribute set to Lax.

Passwords are hashed using Argon2id. Protected endpoints use an authentication guard to verify the user's session.

Session identifiers are regenerated upon login to prevent session fixation. Logging out destroys the current session and disconnects its associated WebSocket connections.

### Remote authentication

Remote authentication is implemented using the 42 OAuth 2.0 authorization code flow.

The backend generates and validates an OAuth state parameter to protect against CSRF attacks, exchanges the authorization code for an access token and retrieves the user's profile from the 42 API.

Once authenticated, the user receives a server-side session through the same mechanism as standard authentication.

### WebSockets and real-time communication

Socket.IO is integrated into NestJS through a custom adapter that shares the session middleware used by the REST API.

WebSocket connections require an authenticated session and an authorized origin. Connections are grouped into user-specific and session-specific rooms, allowing targeted event delivery and session invalidation.

Active connections are tracked to determine online presence, including when a user has multiple tabs open. Session validity is periodically checked to prevent expired or invalidated sessions from maintaining authenticated connections.

Real-time events are used for private messaging, friendship updates, notifications and online presence.

### User interactions and private messaging

Social interactions are implemented through authenticated REST endpoints with resource-specific access and ownership checks.

Private conversations are restricted to their participants, and sending messages requires an accepted friendship. Messages are stored in PostgreSQL and broadcast to conversation participants through WebSockets.

Cursor-based pagination is used for message history, posts and comments.

### Persistent notifications

Social notifications are stored in PostgreSQL and delivered in real time through Socket.IO.

Notifications are generated for accepted friend requests, post likes, pet photo likes and comments. Dedicated REST endpoints allow users to retrieve their notifications and mark them as read.

Notification generation is separated from the main business operation so that a notification failure does not cause the original action to fail.

### API technical documentation

The REST endpoints, authentication mechanisms, request and response formats, validation rules, error codes and WebSocket events are documented in the [API technical documentation](DOC/api/API_EN.md).

# Individual Contributions
## cyglardo
### Breakdown of contribution
Created the stack. Implemented HashiCorp Vault.

### Specific modules / features / components
- Cybersecurity: HashiCorp Vault

### Specific challenges
Understanding HashiCorp Vault and how it shaped the stack.

## llabatut

### Breakdown of contribution

As Tech Lead, I was responsible for backend architecture, API design, technical decisions and frontend-backend coordination.

I designed the initial API endpoint catalog, which evolved throughout development according to the application's requirements. I implemented the authentication, remote authentication, WebSocket, friendship, private messaging and notification systems.

I also contributed to technical integration, code review, testing, debugging and the documentation of the entire API.

### Specific modules / features / components

**Backend architecture and API design**

- Designed the initial REST API endpoint catalog and defined frontend-backend communication contracts.
- Established conventions for request and response formats, HTTP status codes, validation and error handling.
- Created the initial API error code catalog and maintained it collaboratively with the other backend developer throughout development.
- Defined technical approaches and coordinated backend integration.

**Authentication and session management**

- Designed and implemented registration, login, logout, password management and authentication guards.
- Implemented server-side authentication using `express-session`, `connect-pg-simple`, PostgreSQL and secure HTTP-only cookies.
- Implemented Argon2id password hashing, session regeneration and session invalidation.

**Remote authentication**

- Designed and implemented the 42 OAuth 2.0 authorization code flow.
- Handled OAuth state validation, token exchange, profile retrieval, account creation and account conflicts.
- Implemented backend support for linking existing accounts to 42 accounts.
- Integrated remote authentication with the existing session-based authentication system.

**WebSockets and online presence**

- Designed and implemented the real-time communication architecture using Socket.IO.
- Developed a custom adapter sharing HTTP session middleware with WebSocket connections.
- Implemented connection authentication, origin validation, targeted event delivery and session validity checks.
- Implemented online presence management across multiple simultaneous connections and real-time presence updates between friends.

**Friendship system**

- Designed and implemented friendship management, including sending, accepting, declining and cancelling friend requests.
- Implemented friends list retrieval, friendship removal and associated access control rules.
- Integrated real-time friendship updates and online presence information.

**Private messaging**

- Designed and implemented conversation management, persistent message storage and paginated message history.
- Implemented conversation membership checks and friendship-based messaging permissions.
- Integrated real-time message delivery and online presence information.
- Defined client-side synchronization and unread message indicator behavior.

**Notification system**

- Designed and implemented the persistent notification system and its real-time delivery through WebSockets.
- Implemented notification retrieval and read status management.
- Integrated notification generation into friendship, post like, pet photo like and comment operations across the backend modules.

**Testing and technical integration**

- Tested authentication, session persistence, protected endpoints and real-time communication.
- Investigated and resolved backend integration issues involving Docker, Prisma, PostgreSQL, cookies and reverse proxy configuration.
- Reviewed backend behavior and addressed inconsistencies between frontend and backend implementations.

**Technical documentation**

- Created the initial API endpoint and error code catalogs.
- Produced comprehensive technical documentation in English and French, covering the entire REST API, authentication, session management, validation rules, error codes and WebSocket communication.
- Reviewed the documentation against the final backend implementation to ensure technical accuracy.

The complete API technical documentation is available in [English](DOC/api/API_EN.md) and [French](DOC/api/API_FR.md).

### Specific challenges

**Authentication in a containerized architecture**

Implementing persistent authentication required coordinating PostgreSQL session storage, secure cookies, reverse proxy configuration and authentication middleware across multiple services.

**Real-time communication and session security**

Sharing authentication between HTTP and WebSocket connections required a custom Socket.IO adapter. Session-specific rooms and periodic session validity checks were implemented to prevent invalidated sessions from maintaining authenticated connections.

**Online presence and messaging consistency**

Managing multiple simultaneous connections required tracking active connections per user. Combining persistent REST resources with targeted WebSocket events ensured consistent access control, message history and real-time updates.

**External authentication and account management**

Integrating 42 OAuth required handling different deployment environments, account conflicts, account linking and security considerations while maintaining compatibility with standard authentication.

**Technical coordination and documentation**

Maintaining consistent API contracts throughout development required adapting the initial endpoint catalog, resolving integration issues and reviewing the final backend implementation to produce accurate technical documentation.

## mlaffita
### Breakdown of contribution
Designed the frontend's visuals on Figma. Created custom components. Coded the actual pages.

### Specific modules / features / components
- Framework frontend
### Specific challenges

## mrosset
### Breakdown of contribution
Managed the project: planned meetings, lead the meetings, wrote and posted the meeting's records, insured everyone was tasked with something. Designed the database and implementation of multilingual support.

### Specific modules / features / components
- Database
- Support for multiple languages

### Specific challenges
Maintaining team alignment, organizing and managing effective team meetings, coordinating dependencies between different part of the project, ensuring data integrity while adapting database schema to envolving requirements, and integrating multilingual support across an existing frontend without affecting its functionality.

## mtaramar
### Breakdown of contribution
Co-coded the authentication part. Implemented WAF.

### Specific modules / features / components
- Cybersecurity: WAF.

### Specific challenges

# Other relevant information

## API Documentation

The complete technical documentation of the Lauzanimo API is available in both English and French:

- [English documentation](DOC/api/API_EN.md)
- [French documentation](DOC/api/API_FR.md)

The documentation covers REST API endpoints, authentication, session management, request and response formats, validation rules, error codes, image management and real-time communication through WebSockets.
## Usage
## Known limitations

### Private messaging

- Private messaging is limited to one-to-one conversations. Group conversations are not supported.

- Unread message indicators rely on browser-local storage rather than server-side read tracking, limiting synchronization across devices and detection of messages received while offline.

### Real-time communication

- WebSocket events missed during a disconnection are not replayed. Persistent application data can be retrieved again through the REST API.

### Social interactions

- Posts and comments can be deleted but cannot be edited.

- Like counts are displayed, but the list of users who liked a post or a pet photo is not available.

- Tagging and mentions are not supported.

### Authentication

- Linking an existing account to a 42 account is supported by the backend but is not currently available through the user interface.
## Licence & credits



