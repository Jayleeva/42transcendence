// page de profil du student, avec ses infos et ses pets

import AddPetCard from "@/components/features/AddPetCard";
import MiniPetCard from "@/components/features/MiniPetCard";
import StudentCard from "@/components/features/StudentCard";
import { redirect, notFound } from 'next/navigation';
import { callApiWithCookie } from '@/utils/functions/callApiWithCookie';
import { getImageUrl } from "@/utils/functions/getImageUrl";
import { requireCurrentUser } from "@/lib/getMe";
import { getTranslations } from 'next-intl/server';
import BackButton from "@/components/ui/BackButton";
import PostList from "@/components/features/PostList";
import { translateErrors } from "@/utils/functions/translateErrors";


export async function generateMetadata() {
  const t = await getTranslations('App.(App).ProfileStudent.Page');

  return {
    title: t('title'),
  };
}

export default async function Page() {
  const t = await getTranslations('App.(App).ProfileStudent.Page');
  const tErrors = await getTranslations('Errors');
  let errorStatus = 200;

  const me = await requireCurrentUser();
  const petsData = await callApiWithCookie(`/api/users/me/pets`, 'GET');
  const postsData = await callApiWithCookie(`/api/users/${me.id}/posts`, 'GET');

  if (!petsData.ok || !postsData.ok) {
    if (petsData.status === 401 || postsData.status === 401) redirect('/login');
    if (petsData.status === 404 || postsData.status === 404) notFound();
    if (petsData.status === 400 || postsData.status === 400) redirect('/400');

    // Pour toute autre erreur (ex: 500), affiche le message d'erreur traduit
    const errors = petsData.data?.errors || postsData.data?.errors;
    return <p>{translateErrors(errors, tErrors)}</p>;
  }
  
  return (
    <main className="px-4 pt-4">
      <BackButton />
      <div className="flex flex-col items-start item-centerjustify-center gap-6 px-6 py-12 min-h-screen max-w-2xl mx-auto">
      <StudentCard 
        id={me.id} 
        username={me.username } 
        avatarUrl={getImageUrl(me.avatar)} 
        bio={me.bio} 
        myId={me.id}/>
      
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
        <PostList
          endpoint={`/api/users/${me.id}/posts`}
          myId={me.id}
          initialPosts={postsData.data.posts}
          initialCursor={postsData.data.nextCursor}
          initialHasMore={postsData.data.hasMore}
          noPostsText={t('noPosts')}
        />
      </div>
    </main>
  );
}