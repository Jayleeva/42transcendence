// Page des autres utilisateurs ( consulter uniquement, on peut pas modif ou ajouter de photo )

import MiniPetCard from "@/components/features/MiniPetCard";
import StudentCard from "@/components/features/StudentCard";
import { requireCurrentUser } from "@/lib/getMe";
import { callApiWithCookie } from "@/utils/functions/callApiWithCookie";
import { getImageUrl } from "@/utils/functions/getImageUrl";
import { redirect, notFound } from "next/navigation";
import { getTranslations } from 'next-intl/server';
import BackButton from "@/components/ui/BackButton";
import PostList from "@/components/features/PostList";
import { translateErrors } from "@/utils/functions/translateErrors";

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
  const { 'id': userId } = await params;
  
  const t = await getTranslations('App.(App).Users.[Id].Page');
  const tErrors = await getTranslations('Errors');

  const me = await requireCurrentUser();
  const userData = await callApiWithCookie(`/api/users/${userId}`, 'GET');
  const petsData = await callApiWithCookie(`/api/users/${userId}/pets`, 'GET');
  const postsData = await callApiWithCookie(`/api/users/${userId}/posts`, 'GET');
  
  if (!userData.ok || !petsData.ok || !postsData.ok) {
    const errors = userData.data?.errors || petsData.data?.errors || postsData.data?.errors;
    alert(translateErrors(errors, tErrors));
    if (userData.status === 401 || petsData.status === 401 || postsData.status === 401)
      redirect('/login');
    if (userData.status === 404 || petsData.status === 404 || postsData.status === 404)
      notFound();
    if (userData.status === 400 || petsData.status === 400 || postsData.status === 400)
      redirect('/400');    
    return ;
  }

  const pets = petsData.data;

  return (
    <main className="px-4 pt-4">
      <BackButton />
      <div className="flex flex-col items-start item-centerjustify-center gap-6 px-6 py-12 min-h-screen max-w-2xl mx-auto">
      <StudentCard 
        id={userData.data.id} 
        username={userData.data.username } 
        avatarUrl={getImageUrl(userData.data.avatar)} 
        bio={userData.data.bio} 
        myId={me.id}/>

      <h1 className="font-display text-3xl font-bold pt-4">{t('pets')}</h1> 
      {pets && pets.length > 0 ? (
      <div className="flex flex-wrap gap-2 w-full">
        {pets.map((i:any) => (
          <div key={i.id}>
            <MiniPetCard id={i.id} name={i.name} avatarUrl={getImageUrl(i.avatar)} />
          </div>
        ))}
      </div>
      ) : (
        <p className="text-gray-500 italic">
          {t('noPets')}
        </p>
      )}


      <h2 className="font-display text-3xl font-bold pt-4">{t('latestPosts')}</h2>
         <PostList
           endpoint={`/api/users/${userId}/posts`}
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

