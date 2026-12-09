// page de profil du student, avec ses infos et ses pets

import AddPetCard from "@/components/features/AddPetCard";
import MiniPetCard from "@/components/features/MiniPetCard";
import StudentCard from "@/components/features/StudentCard";
import PostCard, { type Post } from "@/components/features/PostCard/PostCard";
import { redirect } from 'next/navigation';
import { callApiWithCookie } from '@/utils/functions/callApiWithCookie';
import { getTranslations } from 'next-intl/server';
import { getImageUrl } from "@/utils/functions/getImageUrl";


// a supprimer apres, juste pour le visu de la page
const MOCK_POSTS: Post[] = [
  {
    id: 1,
    author: { username: "Marjo" },
    createdAt: "2026-11-20",
    text: "Texte seul, sans image.",
    likes: 3,
    comments: [],
  },
  {
    id: 2,
    author: { username: "Melo" },
    createdAt: "2026-11-22",
    text: "Image horizontale",
    imageUrl: "/images-test/milo-horizontal.jpg",
    imageWidth: 1600,
    imageHeight: 900,
    likes: 12,
    comments: [
      { id: 1, username: "user1", text: "Trop mignon" },
      { id: 2, username: "user2", text: "😍" },
    ],
  },
];

export async function generateMetadata() {
  const t = await getTranslations('App.(App).ProfileStudent.Page');

  return {
    title: t('title'),
  };
}

export default async function Page() {
  const t = await getTranslations('App.(App).ProfileStudent.Page');
  const meData = await callApiWithCookie('/api/users/me', 'GET');
  const petsData = await callApiWithCookie(`/api/users/me/pets`, 'GET');

  console.log("recieved medata = " + JSON.stringify(meData));

  if (!meData.ok || !petsData.ok) {
    if (meData.status === 401 || petsData.status === 401)
          redirect('/login');
  }

  return (
    <main className="flex flex-col items-start item-centerjustify-center gap-6 px-6 py-12 min-h-screen max-w-2xl mx-auto">
      <StudentCard id={meData.data.id} username={meData.data.username } avatarUrl={getImageUrl(meData.data.avatar)} bio={meData.data.bio} myId={meData.data.id}/> 

      <h2 className="font-display text-3xl font-bold pt-4">{t('pets')}</h2>
      <div className="flex flex-wrap gap-2 w-full">
        {petsData.data.map((i:any) => (
          <div key={i.id}>
            <MiniPetCard id={i.id} name={i.name} avatarUrl={getImageUrl(i.avatar)}/>
          </div>
        ))}
      <AddPetCard />
      </div>

      <h2 className="font-display text-3xl font-bold pt-4">{t('latestPosts')}</h2>
      {/* ici c'est les mockpost comme sur le feed, a connecter avec le back later*/}
      <div className="flex flex-col gap-6 w-full">
        {MOCK_POSTS.map((post) => (
          <PostCard key={post.id} post={post} bordered={true} />
        ))}
      </div>
    </main>
  );
}