import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL is not defined");
}

const pool = new Pool({
  connectionString,
});

const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("🌱 Starting seed...");

  // =========================================================
  // CLEAN DATABASE
  // =========================================================

  console.log("🧹 Cleaning database...");

  await prisma.notification.deleteMany();
  await prisma.message.deleteMany();
  await prisma.conversationMember.deleteMany();
  await prisma.conversation.deleteMany();

  await prisma.petPhotoLike.deleteMany();
  await prisma.postLike.deleteMany();

  await prisma.comment.deleteMany();
  await prisma.postImage.deleteMany();

  // Disconnect implicit many-to-many Pet <-> Post relations
  // automatically when posts/pets are deleted.
  await prisma.post.deleteMany();

  await prisma.petPhoto.deleteMany();
  await prisma.pet.deleteMany();

  await prisma.oAuthAccount.deleteMany();
  await prisma.friendship.deleteMany();
  await prisma.user.deleteMany();

  console.log("✅ Database cleaned");

  // =========================================================
  // USERS
  // =========================================================

  console.log("👤 Creating users...");

  const alice = await prisma.user.create({
    data: {
      firstname: "Alice",
      lastname: "Martin",
      username: "alice",
      email: "alice@example.com",
      password: "hashed_password_alice",
      bio: "Passionnée par les animaux 🐾",
      birthDate: new Date("1995-04-12"),
    },
  });

  const bob = await prisma.user.create({
    data: {
      firstname: "Bob",
      lastname: "Dupont",
      username: "bob",
      email: "bob@example.com",
      password: "hashed_password_bob",
      bio: "Toujours accompagné de mon chien.",
      birthDate: new Date("1992-08-25"),
    },
  });

  const charlie = await prisma.user.create({
    data: {
      firstname: "Charlie",
      lastname: "Bernard",
      username: "charlie",
      email: "charlie@example.com",
      password: "hashed_password_charlie",
      bio: "Team chats 🐱",
      birthDate: new Date("1998-01-15"),
    },
  });

  const diana = await prisma.user.create({
    data: {
      firstname: "Diana",
      lastname: "Robert",
      username: "diana",
      email: "diana@example.com",
      password: "hashed_password_diana",
      bio: "J'adore découvrir vos animaux !",
      birthDate: new Date("1996-11-03"),
    },
  });

  // =========================================================
  // OAUTH
  // =========================================================

  console.log("🔐 Creating OAuth account...");

  await prisma.oAuthAccount.create({
    data: {
      provider: "42",
      providerAccountId: "42-alice-001",
      userId: alice.id,
    },
  });

  // =========================================================
  // FRIENDSHIPS
  // =========================================================

  console.log("🤝 Creating friendships...");

  await prisma.friendship.create({
    data: {
      requesterId: alice.id,
      receiverId: bob.id,
      status: "ACCEPTED",
    },
  });

  await prisma.friendship.create({
    data: {
      requesterId: charlie.id,
      receiverId: alice.id,
      status: "ACCEPTED",
    },
  });

  await prisma.friendship.create({
    data: {
      requesterId: diana.id,
      receiverId: alice.id,
      status: "PENDING",
    },
  });

  // =========================================================
  // PETS
  // =========================================================

  console.log("🐾 Creating pets...");

  const nala = await prisma.pet.create({
    data: {
      name: "Nala",
      species: "CAT",
      race: "Européen",
      birthDate: new Date("2021-05-10"),
      bio: "Grande spécialiste des siestes.",
      avatar: "/uploads/pets/nala-avatar.jpg",
      ownerId: alice.id,
    },
  });

  const rocky = await prisma.pet.create({
    data: {
      name: "Rocky",
      species: "DOG",
      race: "Labrador",
      birthDate: new Date("2020-09-18"),
      bio: "Toujours prêt pour une promenade.",
      avatar: "/uploads/pets/rocky-avatar.jpg",
      ownerId: bob.id,
    },
  });

  const simba = await prisma.pet.create({
    data: {
      name: "Simba",
      species: "CAT",
      race: "Maine Coon",
      birthDate: new Date("2022-02-03"),
      bio: "Le roi de la maison.",
      avatar: "/uploads/pets/simba-avatar.jpg",
      ownerId: charlie.id,
    },
  });

  // =========================================================
  // PET PHOTOS
  // =========================================================

  console.log("📷 Creating pet photos...");

  const nalaPhoto = await prisma.petPhoto.create({
    data: {
      image: "/uploads/pets/nala-1.jpg",
      petId: nala.id,
    },
  });

  const rockyPhoto = await prisma.petPhoto.create({
    data: {
      image: "/uploads/pets/rocky-1.jpg",
      petId: rocky.id,
    },
  });

  const simbaPhoto = await prisma.petPhoto.create({
    data: {
      image: "/uploads/pets/simba-1.jpg",
      petId: simba.id,
    },
  });

  // =========================================================
  // POSTS
  // =========================================================

  console.log("📝 Creating posts...");

  const postAlice = await prisma.post.create({
    data: {
      content: "Nala profite tranquillement de son après-midi 😸",
      authorId: alice.id,

      pets: {
        connect: [{ id: nala.id }],
      },

      images: {
        create: [
          {
            image: "/uploads/posts/nala-afternoon.jpg",
            width: 1200,
            height: 800,
          },
        ],
      },
    },
  });

  const postBob = await prisma.post.create({
    data: {
      content: "Belle promenade avec Rocky aujourd'hui 🐕",
      authorId: bob.id,

      pets: {
        connect: [{ id: rocky.id }],
      },

      images: {
        create: [
          {
            image: "/uploads/posts/rocky-walk.jpg",
            width: 1080,
            height: 1350,
          },
        ],
      },
    },
  });

  const postCharlie = await prisma.post.create({
    data: {
      content: "Simba surveille son royaume.",
      authorId: charlie.id,

      pets: {
        connect: [{ id: simba.id }],
      },

      images: {
        create: [
          {
            image: "/uploads/posts/simba-home.jpg",
            width: 1600,
            height: 900,
          },
        ],
      },
    },
  });

  // =========================================================
  // COMMENTS
  // =========================================================

  console.log("💬 Creating comments...");

  const bobComment = await prisma.comment.create({
    data: {
      content: "Elle est adorable !",
      authorId: bob.id,
      postId: postAlice.id,
    },
  });

  const aliceComment = await prisma.comment.create({
    data: {
      content: "Rocky a l'air super heureux !",
      authorId: alice.id,
      postId: postBob.id,
    },
  });

  // =========================================================
  // POST LIKES
  // =========================================================

  console.log("❤️ Creating post likes...");

  await prisma.postLike.create({
    data: {
      authorId: bob.id,
      postId: postAlice.id,
    },
  });

  await prisma.postLike.create({
    data: {
      authorId: charlie.id,
      postId: postAlice.id,
    },
  });

  await prisma.postLike.create({
    data: {
      authorId: alice.id,
      postId: postBob.id,
    },
  });

  // =========================================================
  // PET PHOTO LIKES
  // =========================================================

  console.log("❤️ Creating pet photo likes...");

  await prisma.petPhotoLike.create({
    data: {
      authorId: bob.id,
      petPhotoId: nalaPhoto.id,
    },
  });

  await prisma.petPhotoLike.create({
    data: {
      authorId: alice.id,
      petPhotoId: rockyPhoto.id,
    },
  });

  await prisma.petPhotoLike.create({
    data: {
      authorId: diana.id,
      petPhotoId: simbaPhoto.id,
    },
  });

  // =========================================================
  // CONVERSATION
  // =========================================================

  console.log("✉️ Creating conversation...");

  const conversation = await prisma.conversation.create({
    data: {
      members: {
        create: [
          {
            userId: alice.id,
          },
          {
            userId: bob.id,
          },
        ],
      },
    },
  });

  // =========================================================
  // MESSAGES
  // =========================================================

  console.log("💬 Creating messages...");

  await prisma.message.create({
    data: {
      content: "Salut Bob ! Comment va Rocky ?",
      senderId: alice.id,
      conversationId: conversation.id,
    },
  });

  await prisma.message.create({
    data: {
      content: "Salut Alice ! Il va très bien 😊",
      senderId: bob.id,
      conversationId: conversation.id,
    },
  });

  await prisma.message.create({
    data: {
      content: "On se fait une balade avec les animaux bientôt ?",
      senderId: alice.id,
      conversationId: conversation.id,
    },
  });

  // =========================================================
  // NOTIFICATIONS
  // =========================================================

  console.log("🔔 Creating notifications...");

  // Diana sent Alice a friend request
  await prisma.notification.create({
    data: {
      type: "FRIEND_REQUEST",
      userId: alice.id,
      actorId: diana.id,
      read: false,
    },
  });

  // Alice accepted Charlie's friend request
  await prisma.notification.create({
    data: {
      type: "FRIEND_ACCEPTED",
      userId: charlie.id,
      actorId: alice.id,
      read: true,
    },
  });

  // Bob liked Alice's post
  await prisma.notification.create({
    data: {
      type: "POST_LIKE",
      userId: alice.id,
      actorId: bob.id,
      postId: postAlice.id,
      read: false,
    },
  });

  // Bob liked Nala's photo
  await prisma.notification.create({
    data: {
      type: "PET_PHOTO_LIKE",
      userId: alice.id,
      actorId: bob.id,
      petPhotoId: nalaPhoto.id,
      read: false,
    },
  });

  // Bob commented on Alice's post
  await prisma.notification.create({
    data: {
      type: "COMMENT",
      userId: alice.id,
      actorId: bob.id,
      commentId: bobComment.id,
      read: false,
    },
  });

  // Message notification
  await prisma.notification.create({
    data: {
      type: "MESSAGE",
      userId: bob.id,
      actorId: alice.id,
      read: false,
    },
  });

  console.log("✅ Seed completed successfully!");
  console.log("");
  console.log("Created:");
  console.log("  4 users");
  console.log("  1 OAuth account");
  console.log("  3 friendships");
  console.log("  3 pets");
  console.log("  3 pet photos");
  console.log("  3 posts");
  console.log("  2 comments");
  console.log("  3 post likes");
  console.log("  3 pet photo likes");
  console.log("  1 conversation");
  console.log("  3 messages");
  console.log("  6 notifications");
}

main()
  .catch((error) => {
    console.error("❌ Seed failed:");
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });