// page des autres utilisateurs ( consulter uniquement, on peut pas modif ou ajouter de photo )
import NotFound from "@/app/not-found";
import MiniPetCard from "@/components/features/MiniPetCard";
import StudentCard from "@/components/features/StudentCard";
import { requireCurrentUser } from "@/lib/getMe";
import { callApiWithCookie } from "@/utils/functions/callApiWithCookie";
import { getImageUrl } from "@/utils/functions/getImageUrl";
import { redirect } from "next/navigation";
import { getTranslations } from 'next-intl/server';
import PostList from "@/components/layout/PostList";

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
  const me = await requireCurrentUser();
  const userData = await callApiWithCookie(`/api/users/${userId}`, 'GET');
  const petsData = await callApiWithCookie(`/api/users/${userId}/pets`, 'GET');

  if (!userData.ok || !petsData.ok) {
    if (userData.status === 401 || petsData.status === 401)
          redirect('/login');
    if (userData.status === 404 || petsData.status === 404) {
      return (NotFound());
    }
  }
  const pets = petsData.data;

  return (
    <main className="flex flex-col items-start item-centerjustify-center gap-6 px-6 py-12 min-h-screen max-w-2xl mx-auto">
      <StudentCard 
        id={userData.data.id} 
        username={userData.data.username } 
        avatarUrl={getImageUrl(userData.data.avatar)} 
        bio={userData.data.bio} 
        myId={me.id}/>

      <h1 className="font-display text-3xl font-bold pt-4">{t('pets')}</h1> 
      {pets && pets.length > 0 ? (
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {pets.map((i:any) => (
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

      <h2 className="font-display text-3xl font-bold pt-4">{t('latestPosts')}</h2>
      <div className="flex flex-col gap-6 w-full">
        <PostList endpoint={`/api/users/${userId}/posts`} myId={me.id}/>
      </div>
    </main>
  );
}

       /*{posts && posts.length > 0 ? (</main> {posts.map((i:any) => (
          <div key={i.id}>
            <PostCard myId={me.id} post={i} bordered={true}/>
          </div>
        ))}
      </div>
      ) : (
        <p className="text-gray-500 italic">{t('noPosts')}</p>
      )}*/