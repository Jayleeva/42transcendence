*This project has been created as part of the 42 curriculum by cyglardo, llabatut, mlaffita, mrosset, mtaramar.*

# Description
## What was asked
Create a web app that can handle multiple clients at a time.

Its exact form and purpose was up to us.

## What we did
A social platform to share pictures of 42 students' pets.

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
|Frontend|NextJS|Easier for beginners than Angular and more modern than React; works with Tailwind CSS; uses Typescript.|
|Backend|NestJS|Has similarities with C++; facilitates auth, upload and websockets; uses Typescript.|
|Database|PostgreSQL|Well documented and more suited than MySQL for what we chose to do.|
|Styling solution|Tailwind CSS|Allows to inject styling in a readable way, avoiding multiple files.|
|ORM|Prisma|Facilitates relation between backend and DB.|
|Containers|Docker|Familiar and works fine.|
|Vault|HashiCorp|The only vault accepted by the subject.|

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
|Feature|Student|Brief description|
|---|---|---|
|WAF|mtaramar||
|Vault|cyglardo|The secrets are centralized, isolated and encrypted for max. security.|
|ORM|mrosset|The database is migrated easily through Prisma.|
|Authentication|cyglardo, llabatut, mlaffita, mrosset, mtaramar|Users must use valid credentials in order to log in. They can create an account in order to do so.|
|RemoteAuth|llabatut|Users can use remote auth from 42 in order to log in.|
|Disconnection|cyglardo, llabatut, mlaffita, mrosset, mtaramar|Users can log out.|
|Profile page|cyglardo, llabatut, mlaffita, mrosset, mtaramar|Users can view profiles and edit their own. They can upload an avatar.|
|Friends system|cyglardo, llabatut, mlaffita, mrosset, mtaramar|Users can add each other as friends.|
|Private messages|cyglardo, llabatut, mlaffita, mrosset, mtaramar|Users can send private messages to their added friends.|
|Pet profiles|cyglardo, llabatut, mlaffita, mrosset, mtaramar|Users can create and edit profiles for their pets on their own profile. They can upload avatars for each pets.|
|Gallery|cyglardo, llabatut, mlaffita, mrosset, mtaramar|Users can upload pictures in their pets' respective galleries.|
|Post|cyglardo, llabatut, mlaffita, mrosset, mtaramar|Users can create posts, with or without pictures.|
|Comment|cyglardo, llabatut, mlaffita, mrosset, mtaramar|Users can comment posts.|
|Like|cyglardo, llabatut, mlaffita, mrosset, mtaramar|Users can like/unlike posts and gallery pictures.|
|Feed|cyglardo, llabatut, mlaffita, mrosset, mtaramar|Users can see their friends' last posts in real time.|
|Data deletion|cyglardo, llabatut, mlaffita, mrosset, mtaramar|Users can delete their profile, their avatar, their pets, their gallery photos, their posts, their comments.|
|Notifications|cyglardo, llabatut, mlaffita, mrosset, mtaramar|Users are notified in real-time when someone did something related to them (private msgs, friend request, likes and comments).|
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
|Module of choice|Notifications+|cyglardo, llabatut, mlaffita, mrosset, mtaramar|1|
|**Total points**| | |**17**| 

## Justification
Using frameworks is the professionnal way of doing things: we "loose" some time understanding how it works, but we gain time by not having to reinvent what was already invented. We did use Next.js for the front and Nest.js for the back.

Using Websockets allows for instant updates which is necessary for a social platform where you want to know immediately if someone did anything related to you. Our project does have real-time updates across clients (chat, notifications, online status), it does handle connection/disconnection gracefully !!!, and it does have an efficient message broadcasting !!!. 

User interactions is mandatory for a "social" platform. Our users can indeed chat which each other (as long as they're friends), view each other's profiles, and add each other as friend.

We first understood the notification system as "notify users when other users did something related to them", which we implemented using websockets, as it makes sense for a social platform. We later realized that what the module intended was toast notifications. We do have some toast notifications: confirmations that modifications of profiles (users' and pets') have been saved. Right now, we don't have toast notifications for creation and deletion: we intend to make some for the creation and deletion of posts. !!!

Using an ORM actually simplifies the management of the database and is more professionnal. We did use Prisma.

Making our own components made sense for two reasons: for its learning value and its reusability. We did follow a graphic chart that includes a color palette and a typography(!!! est-ce qu'on devait faire nos propres fonts?); the icons used all come from the same library (!!! est-ce qu'on devait les faire nous?). We did create more than 10 reusable components (!!!). We also made custom illustrations for some pages (404, 400, contact !!!). 

Since the goal of our platform is the sharing of pets' pictures, a file upload and management system was mandatory. Even if we don't allow for any type of files to be uploaded, we do offer the possibility to upload pictures. The pictures are validated by both client and server sides (!!!), there's a preview, the upload is fast enough that there's no need for a progress indicator, there's a max size at 10 mb, the pictures are passed through Sharp in order to both avoid fake files and erase metadata, they're given an uuid, they're stored in a dedicated volume only accessible to the backend, and only their owners can delete them.

Supporting multiple languages allows for a bigger audience, which makes sense for a social platform. We followed the i18n method, using next-intl for the translations so that the website can be displayed in French, English, or German.

Same for the support for additionnal browsers. Using frameworks greatly simplified this, as the responsive aspect is handled by them directly.

Having standard user management and authentication is mandatory for a social platform. Our website is indeed accessible only through authentication, either by creating an account directly on it and login with that, or by using the remote authentication from 42. If not authenticated, each API call will end up with a 401 status and redirect on the login page. Users can update their profile, upload an avatar, add each other as friends and see each other's online status, and they have a profile page displaying the information they gave.

Remote authentication made sense for our project, since we're targetting 42's students. We did implement it.

We chose to use WAF and HashiCorp Vault in order to get more familiar with professional ways of protecting webapps, and in a concern to protect our users' data. All environment variable, secret or not, are injected into Vault during the building phase, and the file that was read in order to do that is then deleted and never, ever pushed on git. Special credentials are created strictly for the services that need to access them: here, only the backend. The certificate and its key are created by Vault and only Nginx is given access to it. WAF is implemented (!!!).

We know that we can't pretend to the "File upload" minor module, however, we consider that our "gallery" feature is close enough: users can upload public pictures, which are validated by both client and server sides (!!!), there's a preview, the upload is fast enough that there's no need for a progress indicator, there's a max size at 10 mb, the pictures are passed through Sharp in order to both avoid fake files and erase metadata, they're given an uuid, they're stored in a dedicated volume only accessible to the backend, and only their owners can delete them. Plus, people can like the pictures. We think it deserves 1 point.

In our understanding, there was no offered module that encapsulated the "post" feature. Our users can create posts, either simple texts or captioned pictures, and share them on the platform for their friends to see on their feed, or anyone on their profile page. People can like and comment those. We see it as a minor module, worth 1 point.

We also understood that there was no offered module specifically for notifications as we made them. We do have the toasts ones, but in addition to that, we implemented notifications for likes, comments, and friend requests - using websockets, as it made sense for a social platform. We think it is worth 1 point.

## How each was implemented

We chose `next-intl` because it integrates easily with `Next.js` and supports both Server and Client Components. It also provides pluralization, dynamic translations and locale management.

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
Conceptualized the API and endpoints. Co-coded the authentication part.

### Specific modules / features / components
- Framework backend

### Specific challenges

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
Co-coded the authentication part. Implemented WAF.

### Specific modules / features / components
- Cybersecurity: WAF.

### Specific challenges

# Other relevant information
## Usage
## Known limitations
## Licence & credits



