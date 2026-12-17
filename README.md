*This project has been created as part of the 42 curriculum by cyglardo, llabatut, mlaffita, mrosset, mtaramar.*

# Description
## What was asked
Design and develop a full-stack web application capable of handling multiple simultaneous users, while meeting a set of technical and functional requirements defined by the 42 curriculum.

The concept, architecture and features of the application were up to and chosen by us.

## What we did
Lauzanimo: a social platform dedicated to the pets of 42 students!

Users can create their own profiles and add cards of their pets, share pictures and posts, interact through likes and comments, add friends and communicate through real-time private messaging.

The project also integrates secure session-based authentication, OAuth 2.0 authentication through 42, a custom design system, multilingual support and server-side image processing.

# Instructions
## Prerequisites
The project is fully compatible with at least Chrome, Firefox, and Edge. Use one of these browsers.

## Installation
Clone this repository:
```
git clone
```
Make sure you're in the local repository. 
```
cd thenameyougave
```
Compile and launch it with:
```
make
```

## Use


# Resources
## Traditional sources
### Frameworks choice
- https://rikkeisoft.com/blog/web-development-frameworks/

### How to use the frameworks
- https://nextjs.org/docs
- https://nextjs.org/learn/dashboard-app
- https://docs.nestjs.com/
- https://www.typescriptlang.org/docs/
- https://www.youtube.com/watch?v=PMva3v8K6h4&list=PLs_WqGRq69UiSaXX85NRUX4rkeiNP3K6l

### Authentication & Security
- https://expressjs.com/en/resources/middleware/session/
- https://www.npmjs.com/package/connect-pg-simple
- https://github.com/ranisalt/node-argon2
- https://oauth.net/2/
- https://api.intra.42.fr/apidoc

### Tools
- https://socket.io/fr/get-started/chat
- https://brm.io/matter-js/
- https://ably.com/topic/socketio-vs-websocket
- https://openclassrooms.com/en/courses/1733551-gerez-votre-serveur-linux-et-ses-services/5236081-mettez-en-place-un-reverse-proxy-avec-nginx
- https://docs.nestjs.com/websockets/gateways
- https://developer.mozilla.org/en-US/docs/Web/API/WebSockets_API

### Database
- https://www.postgresql.org/docs/16/index.html
- https://www.prisma.io/docs/orm/v7

### Github remote
- https://docs.github.com/en/get-started/git-basics/managing-remote-repositories

### HashiCorp Vault
- https://developer.hashicorp.com/hcp/docs

### WAF (modsecurity)
- https://www.youtube.com/watch?v=5eRxOYbaIEI
- https://www.cisco.com/site/ca/fr/learn/topics/security/what-is-web-application-firewall-waf.html

### Support for multiple languages
- https://next-intl.dev/docs/getting-started

## AI use
AI was used as a technical assistant during development, particularly for exploring technical solutions, understanding concepts, reviewing code, debugging and troubleshooting. It also assisted with the writing, structuring and english translation of the API documentation.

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
- Figma

## Communication medium
Discord server.

# Technical Stack
|Feature|Techno|Reason|
|---|---|---|
|Frontend|NextJS|Provides a structured React framework with TypeScript and Tailwind CSS support.)|
|Backend|NestJS|Has similarities with C++.Provides a modular architecture with TypeScript and simplifies the implementation of REST APIs, authentication, file uploads and WebSockets.|
|Database|PostgreSQL|Well documented and suited to the relational structure of our application.|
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
  - Users and authentication: user profiles and OAuth accounts.
  - Pets: pet profiles, photos and ownership.
  - Social interactions: friendships, posts, comments and likes.
  - Messaging: conversations, conversation members and private messages.
  - Notifications: user notifications.

The schema includes one-to-one, one-to-many and many-to-many relationships. UUIDs, primary and foreign keys, unique constraints and cascading deletions are used to ensure data integrity and consistency.

The following Entity-Relationship Diagram (ERD) illustrates the database structure, including tables, relationships, key fields and data types.
![alt text](<Structure tables DB.png>)

# Features List

|Feature|Student|Brief description|
|---|---|---|
|WAF|mtaramar|Every request is inspected by ModSecurity and the OWASP Core Rule Set before reaching the application. Attacks such as SQL injection or XSS are blocked.|
|Vault|cyglardo|The secrets are centralized, isolated and encrypted for max. security.|
|ORM|mrosset|The database is migrated easily through Prisma.|
|Authentication|cyglardo, llabatut|Users must use valid credentials in order to log in. They can create an account in order to do so.|
|RemoteAuth|llabatut|Users can log in using their 42 account through OAuth 2.0|
|Session management|llabatut|User authentication is maintained through server-side sessions and secure cookies.|
|Disconnection|cyglardo, llabatut|Users can log out.|
|Profile page|cyglardo, mlaffita, mrosset, mtaramar|Users can view profiles and edit their own. They can upload an avatar.|
|Password management|cyglardo, llabatut, mrosset |Users can change their password from their account settings.|
|User search|mtaramar| Users can search for other users by username, first name or last name.
|Friends requests|cyglardo, llabatut|Users can send, accept, decline and cancel friend requests.|
|Friends system|llabatut|Users can manage their friendships, view their friends list and remove existing friends.
|Online presence|llabatut|Users can see their friends' online status in real time.|
|Private messages|cyglardo, llabatut|Users can exchange private messages with their friends in real time and access their conversation history.|
|Real-time communication|cyglardo, llabatut|WebSockets enable instant messaging, notifications, friendship updates and online presence.|
|Pet profiles|mtaramar|Users can create and edit profiles for their pets on their own profile. They can upload avatars for each pets.|
|Gallery|cyglardo, mlaffita, mtaramar|	Users can upload, view, like and delete pictures in their pets' galleries,|
|Post|cyglardo, mlaffita, mtaramar|Users can create posts, with or without pictures.|
|Comment|mtaramar|Users can comment posts.|
|Like|mtaramar|Users can like/unlike posts and gallery pictures.|
|Feed|cyglardo, mlaffita, mtaramar|Users can view their own and their friends' latest posts.|
|Pagination|llabatut, mtaramar|Posts, comments and messages are loaded progressively .
|Image upload and processing|mtaramar|Uploaded images are validated, resized and converted to WebP on the server.|
|Data deletion|mtaramar|Users can delete their profile, their avatar, their pets, their gallery photos, their posts, their comments.|
|Notifications|cyglardo, llabatut|Users receive real-time notifications for likes, comments and accepted friend requests.|
|Notification management|llabatut|Users can mark individual notifications or all notifications as read.|
|Toast notifications|cyglardo|Users receive visual feedback on their actions.|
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
|Accessibility and Internationalization|Support for multiple languages|mrosset|1|
|Accessibility and Internationalization|Support for additional browsers|mlaffita|1|
|User management|Standard user management and authentication|cyglardo, llabatut, mlaffita, mrosset, mtaramar|2|
|User management|Remote authentication|llabatut|1|
|Cybersecurity|Implement WAF/ModSecurity (hardened) + HashiCorp Vault for secrets|cyglardo, mtaramar|2|
|Module of choice|Gallery|cyglardo, mlaffita, mrosset, mtaramar|1|
|Module of choice|Post|cyglardo, mlaffita, mrosset, mtaramar|1|
|Module of choice|Notifications|cyglardo, llabatut|1|
|**Total points**| | |**18**| 

## Justification
__Frameworks__ : Using frameworks allowed us to benefit from established tools and focus on the application's functionality rather than reinventing existing solutions. We chose Next.js for the frontend and NestJS for the backend, providing a structured full-stack architecture based on TypeScript.

__WebSockets__ : Using WebSockets allows for instant updates, which are particularly relevant for a social platform. Our application uses Socket.IO to provide real-time private messaging, notifications, friendship updates and online presence. Connections are authenticated through the same server-side sessions as the REST API, and events are broadcast to the relevant users.

__User interactions__ : User interactions are essential to a social platform. Our users can view each other's profiles, manage friendships, exchange private messages, share posts and interact through likes and comments.

__Notification system__ : We implemented toast notifications to provide immediate feedback on user actions, including the creation, modification and deletion of resources. This allows users to receive clear confirmations and error messages without interrupting their navigation.

__ORM__ : Using an ORM simplifies database management, provides type-safe queries and improves maintainability. We chose Prisma.

__Custom-made design system__ : __Custom-made design system__ : Creating our own components made sense for two reasons: their educational value and reusability. We followed consistent design guidelines, including a color palette, typography and icons from a single library. We created more than 10 reusable components to ensure visual consistency across the application. We also designed custom illustrations for several pages, including the 404, 400 and contact pages.

__File upload__ : Since the goal of our platform is to share pictures of pets, an image upload and management system was essential. Uploaded images are validated on the server, with a maximum file size of 10 MiB. Sharp is used to validate image formats, resize images, remove metadata and convert them to WebP. Each image is assigned a unique UUID-based filename and stored in a dedicated Docker volume. Only authorized owners can delete their images.

__Multiple Languages__ : Supporting multiple languages allows for a bigger audience, which makes sense for a social platform. We followed the i18n method, using next-intl for the translations so that the website can be displayed in French, English, or German.

__Additionnal browsers__ : Supporting additional browsers allows us to reach a wider audience. Using established web frameworks helped us ensure compatibility across different browsers.

__User management__ : Standard user management and authentication are essential to a social platform. Users can create an account and log in using their credentials or their 42 account. Passwords are hashed using Argon2id, and authentication relies on server-side sessions stored in PostgreSQL and secure HTTP-only cookies. Protected API endpoints require an authenticated session and return a 401 Unauthorized response otherwise. Users can manage their profiles, change their password if they have a password-based account, upload an avatar, manage friendships and view their friends' online status.

__Remote authentication__ : Remote authentication made sense for our project since it targets 42 students. We integrated the 42 OAuth 2.0 authorization code flow, allowing users to authenticate using their existing 42 account without providing their 42 credentials to our application.

__WAF/ModSecurity__ : We chose to use ModSecurity and HashiCorp Vault to become more familiar with professional security practices for web applications and to protect our users' data. All environment variables, whether sensitive or not, are injected into Vault during the build phase. The source file is then deleted and never committed to Git. Dedicated credentials are created exclusively for services requiring access to Vault, in this case the backend. The TLS certificate and its private key are generated by Vault. ModSecurity is integrated into Nginx to provide an additional layer of protection against common web attacks.

__Custom gallery__ : Our custom gallery feature allows users to upload and share public pictures of their pets. Images are validated on the server, with a maximum file size of 10 MiB. They are processed using Sharp to validate their format, remove metadata and convert them to WebP. Each image is assigned a unique UUID-based filename and stored in a dedicated Docker volume, with read-write access for the backend and read-only access for Nginx. Only their owners can delete them. Users can also interact with these pictures through likes. We consider this feature a custom minor module worth 1 point.

__Custom posts__ : As none of the proposed modules specifically covers the creation and sharing of posts, we implemented this feature as a custom module. Our users can create posts, either simple texts or captioned pictures, and share them on the platform for their friends to see on their feed, or anyone on their profile page. People can like and comment those. We see it as a minor module, worth 1 point.

__Custom notifications__ : In addition to toast notifications, we implemented a persistent notification system for social interactions, including post likes, pet photo likes, comments and accepted friend requests. Notifications are stored in the database and delivered in real time through WebSockets. Users can retrieve their notification history and mark notifications as read individually or collectively.

## How each was implemented

### Translation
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

### Image upload and storage

Images are received with Multer (10 MiB, one file, image types only, SVG refused). Sharp reads the real format from the file's bytes, refuses unsupported formats, applies the EXIF orientation, resizes the image, removes metadata and re-encodes it as WebP.

Each file gets a random UUID name and is stored in a dedicated Docker volume. Nginx serves the images directly, read-only, with no directory listing. A new file is deleted if the database update fails, and an old file is only removed once the database is updated.

### User profiles and search

Profile updates are partial and validated by DTOs. The birth date can only be set once: the update only matches a user whose birth date is still empty. Users must be at least 18.

The user search looks for the text in the username, first name and last name, case-insensitively, excludes the current user, and uses offset pagination.

Deleting an account removes the user and all of their sessions in a single transaction. Their related data is removed by database cascades, and their image folder is deleted from disk.

### Pets and gallery

Each pet belongs to one owner. Every write route first checks that the pet exists, then that the current user owns it. On update, a missing field is kept and.

Each pet has a gallery of up to 28 photos, listed newest first. The limit is checked before the image is processed, to avoid useless work. Deleting a pet removes its photos and their likes by cascade, then its folder on disk.

### Posts, feed and comments

A post contains text, one image, or both, an empty post is refused. The image goes through the same Sharp pipeline as the gallery.

The feed shows the current user's posts and those of their accepted friends. The feed, a user's posts and a post's comments use cursor pagination with 20 items per page: the backend fetches 21 items to know whether another page exists.

Posts are sorted newest first and comments oldest first, with the id as a tie-breaker when two items share the same date. Comment content is trimmed, so a comment made only of spaces is refused. Only its author can delete a post or a comment. Deleting a post removes its comments and likes by cascade, then its image if the post have one.

### Likes

Post likes and pet photo likes work the same way. A unique constraint (one like per user and item), combined with `createMany` and `skipDuplicates`, makes liking idempotent: liking twice keeps a single like and does not fail. Unliking uses `deleteMany`, which also succeeds when there was no like.

A notification is only sent when a new like is actually created.

### API technical documentation

The REST endpoints, authentication mechanisms, request and response formats, validation rules, error codes and WebSocket events are documented in the [API technical documentation](DOC/api/API_EN.md).

# Individual Contributions
## cyglardo
### Breakdown of contribution
As Project Owner, I was responsible for the global vision of the project, thinking of what would work better for our users, prioritizing the features and checking that the overall work was progressing. I created the readMe, readying empty sections that I filled along the way. This task was then completed by different teammates, mostly Llabatut. I used the Notion document she made to follow the advancement of the project. 

I created the stack: its structure in the arborescence, the entrypoint scripts, the Dockerfiles and the docker-compose.yml are initially of my making (some have been edited by colleagues along the way). I also made the first version of the nginx configuration file, which was then adapted for the WAF module by Mtaramar.

I implemented HashiCorp Vault into the project in order to add a layer of security to it. 

I then tackled at a task that proved to be far greater than I originally thought: connecting the front to the back, using the endpoints that Llabatut and Mtaramar created, and incorporating their responses into the components that Mlaffita coded, so that the buttons actually clicked, and that the website displayed actual data it actually stored. I did that for every endpoints, and contrary to my original belief, it *was* different everytime.

### Specific modules / features / components
- **Cybersecurity**: HashiCorp Vault
- **Forms**: initial form, prefilled form, and the form specific for the modification of the password.
- **ConversationList**: component that lists all existing conversations with the user.
- **DeleteButton**: button to delete profiles.
 
### Specific challenges
- **Vault:** Understanding HashiCorp Vault and how it shaped the stack.
- **Api calls**: Implementing the function used for every api call so that it works no matter what it must send or receive, and passing it what it needed in the format it needed so that the front and back could actually understand each other. Verifying every status that the backend could send in response and deciding what to do for each depending on the endpoint.
- **Frontend language / framework**: Understanding why Server Components and Client Components can't do certain things, where we can or can't use an async and why, what's a useRef and its difference with useEffect, ... 

## llabatut

### Breakdown of contribution

As Tech Lead, I was responsible for backend architecture, API design, technical decisions and frontend-backend coordination.

I designed the initial API endpoint and error code catalogs, implemented the backend authentication, remote authentication, WebSocket, friendship, private messaging and notification systems, and contributed to technical integration, code review, testing and debugging.

I also produced the complete bilingual API technical documentation.

### Specific modules / features / components

- **Backend architecture and API design:** Initial REST API endpoint catalog, communication contracts, standardized validation and error handling, and collaborative maintenance of the error code catalog.
- **Authentication and session management:** Registration, login, logout, password management, Argon2id password hashing, persistent server-side sessions, session regeneration and invalidation.
- **Remote authentication:** 42 OAuth 2.0 integration, secure authorization flow, account creation, conflict handling and backend account linking.
- **WebSockets and online presence:** Custom Socket.IO adapter, shared HTTP and WebSocket authentication, connection tracking, session validity checks, targeted event delivery and online presence management.
- **Friendship system:** Friend request management, friends list, friendship removal, access control and real-time updates.
- **Private messaging:** Conversation management, persistent messages, paginated history, friendship-based permissions, real-time delivery and definition of client-side synchronization behavior.
- **Notification system:** Persistent notifications, read status management, real-time delivery infrastructure and integration into friendship, post like, pet photo like and comment operations.
- **Technical integration:** Backend testing, debugging, code review and frontend-backend integration.
- **Technical documentation:** Comprehensive English and French API documentation, reviewed against the actual backend implementation.

### Specific challenges

- **Authentication and session security:** Coordinating persistent sessions, secure cookies and reverse proxy configuration across containerized services, while integrating standard and remote authentication.
- **Real-time communication:** Sharing HTTP sessions with WebSocket connections through a custom adapter, handling session invalidation and managing online presence across multiple simultaneous connections.
- **Social interactions and data consistency:** Combining persistent REST resources with targeted WebSocket events while maintaining access control, friendship-based permissions and consistent application state.
- **Technical coordination and documentation:** Adapting API contracts to evolving requirements, resolving integration issues and ensuring consistency between the backend implementation, frontend expectations and technical documentation.

## mlaffita
### Breakdown of contribution
* **UI/UX Design & Branding:** Designed the entire visual identity on Figma, including the logo, color palette, typography, and global layout architecture.
* **Frontend Architecture:** Structured the application's page hierarchy, navigation flow, and overall site organization.
* **Frontend Development:** Developed all user-facing pages from scratch, ensuring full responsiveness across desktop, tablet, and mobile devices.

### Specific modules / features / components
- Visual identity
- Framework frontend
- Reusable Components
- Responsive Layouts

### Specific challenges
* **Cross-Device Responsiveness:** Adapting complex page layouts to fit various screen sizes without breaking the UI or losing readability.
* **Design-to-Code Consistency:** Translating Figma mockups into actual pages, maintainable code while keeping components modular and reusable.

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
As Security Lead, I was responsible for protecting user data, access permissions and the application's entry point.

I implemented a large part of the REST API: the user, pet, image upload and post modules and standardized error codes.
On the infrastructure side, I configured the Web Application Firewall (ModSecurity with the OWASP Core Rule Set) in Nginx.
I also contributed to technical integration, testing and debugging.

### Specific modules / features / components
- **WAF:** ModSecurity and OWASP CRS in Nginx, paranoia level 2, audit log analysis, targeted rule exclusions and proof tests.
- **User management:** profile create and update, user search with pagination, avatar upload and removal, account deletion.
- **Pets and gallery:** pet profiles, pet avatars, photo gallery and photo likes/unlikes.
- **Image upload system:** Multer upload limits, Sharp validation and processing, UUID file names.
- **Posts:** Posts with text and/or one image only, feed and per-user posts with cursor pagination, likes/unlike, comments and comment deletion.
- **Infrastructure hardening:** Postgres and Vault ports bound to localhost, secrets removed from the Nginx container, upload size limits aligned between Nginx, Next.js and the backend.

### Specific challenges
- **Tuning the WAF without breaking the app:** paranoia level 2 produced false positives on normal requests (a post starting with "Post" looked like a Unix command). Each one had to be traced in the audit logs and fixed with the narrowest possible exclusion, instead of lowering the protection level.
- **Keeping files and database consistent:** an image lives both on disk and in the database, so every upload, replacement and deletion follows a strict order.
- **Safe image handling:** never trusting the file name or MIME type sent by the client, re-encoding every image so that fake or malicious files are never stored, and blocking path traversal.
- **Pagination:** cursor pagination for the feed and comments, which stays stable while new posts arrive, and offset pagination for the user search.

## API Documentation

The complete technical documentation of the Lauzanimo API is available in both English and French:

- [English documentation](DOC/api/API_EN.md)
- [French documentation](DOC/api/API_FR.md)

The documentation covers REST API endpoints, authentication, session management, request and response formats, validation rules, error codes, image management and real-time communication through WebSockets.

## Usage
Lauzanimo is made for 42 students or allumni to create a profile for themselves and cards for their pets, add photos of said pets in their respective gallery, add each other as friends, send each other private messages, and share posts related to their pets for their friends to see. It is a place to celebrate our faithful companions together!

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



