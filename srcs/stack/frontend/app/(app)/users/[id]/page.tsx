// page des autres utilisateurs ( consulter uniquement, on peut pas modif ou ajouter de photo )

import NotFound from "@/app/not-found";
import MiniPetCard from "@/components/features/MiniPetCard";
import StudentCard from "@/components/features/StudentCard";
import { requireCurrentUser } from "@/lib/getMe";
import { callApiWithCookie } from "@/utils/functions/callApiWithCookie";
import { getImageUrl } from "@/utils/functions/getImageUrl";
import { redirect } from "next/navigation";
import { getTranslations } from 'next-intl/server';
import PostCard, { type Post } from "@/components/features/PostCard/PostCard";

// penser a passer isOwner={false}
// comme ca la card addpet apparait pas 

// a supprimer apres, juste pour le visu de la page
// const MOCK_POSTS: Post[] = [
//   {
//     id: 1,
//     author: { username: "Marjo" },
//     createdAt: "2026-11-20",
//     text: "Texte seul, sans image.",
//     likes: 3,
//     comments: [],
//   },
//   {
//     id: 2,
//     author: { username: "Melo" },
//     createdAt: "2026-11-22",
//     text: "Image horizontale",
//     imageUrl: "/images-test/milo-horizontal.jpg",
//     imageWidth: 1600,
//     imageHeight: 900,
//     likes: 12,
//     comments: [
//       { id: 1, username: "user1", text: "Trop mignon" },
//       { id: 2, username: "user2", text: "😍" },
//     ],
//   },
// ];

export async function generateMetadata() {
  const t = await getTranslations('App.(App).Users.[Id].Page');

  return {
    title: t('title'),
  };
}

export default async function Page({
  params,
  }: {
  params: Promise<{ 'id': string }>;
  }) {
  const t = await getTranslations('App.(App).Users.[Id].Page');

  // 1. On attend la résolution de params et on extrait 'user-id' dans la variable userId
  const { 'id': userId } = await params;
  const meData = await callApiWithCookie('/api/users/me', 'GET');
  
  const me = await requireCurrentUser();
  const userData = await callApiWithCookie(`/api/users/${userId}`, 'GET');
  const petsData = await callApiWithCookie(`/api/users/${userId}/pets`, 'GET');
  console.log("recieved userdata for searched profile = " + JSON.stringify(userData));

  if (!userData.ok || !petsData.ok) {
    if (userData.status === 401 || petsData.status === 401)
          redirect('/login');
    if (userData.status === 404 || petsData.status === 404) {
      return (NotFound());
    }
  }

  const pets = petsData.data || []; 
  //const posts = MOCK_POSTS || [];
  const posts : Post[] = []; // test tableau vide 

  return (
    <main className="flex flex-col items-start item-centerjustify-center gap-6 px-6 py-12 min-h-screen max-w-2xl mx-auto">
      <StudentCard 
        id={userData.data.id} 
        username={userData.data.username } 
        avatarUrl={getImageUrl(userData.data.avatar)} 
        bio={userData.data.bio} 
        // is owner ?? 
        myId={meData.data.id}/> 

      {/* Pet ici */}
      <h1 className="font-display text-3xl font-bold pt-4">{t('pets')}</h1> 
        {pets.length > 0 ? (
        <div className="flex flex-wrap gap-2 w-full">
          {pets.map((i: any) => (
            <div key={i.id}>
              <MiniPetCard id={i.id} name={i.name} avatarUrl={i.avatar} />
            </div>
          ))}
        </div>
      ) : (
        <p className="text-gray-500 italic">
          {t('noPets')}
        </p>
      )}

      {/* Pet ici */}
      <h2 className="font-display text-3xl font-bold pt-4">{t('latestPosts')}</h2>
      {/* ici c est les mockpost comme sur le feed, a connecter avec le back later */}
      {posts.length > 0 ? (
        <div className="flex flex-col gap-6 w-full">
          {posts.map((post) => (
            <PostCard key={post.id} post={post} bordered={true} myId={me.id} />
          ))}
        </div>
      ) : (
        <p className="text-gray-500 italic">{t('noPosts')}</p>
      )}

    </main>
  );
}