// page de profil du student, avec ses infos et ses pets

import AddPetCard from "@/components/features/AddPetCard";
import MiniPetCard from "@/components/features/MiniPetCard";
import StudentCard from "@/components/features/StudentCard";
import PostCard, { type Post } from "@/components/features/PostCard/PostCard";
import { redirect } from 'next/navigation';
import { callApiWithCookie } from '@/utils/functions/callApiWithCookie';
import { getImageUrl } from "@/utils/functions/getImageUrl";
import { requireCurrentUser } from "@/lib/getMe";
import { getTranslations } from 'next-intl/server';
import NotFound from "@/app/not-found";
import BadRequest from "@/app/bad-request";


export async function generateMetadata() {
  const t = await getTranslations('App.(App).ProfileStudent.Page');

  return {
    title: t('title'),
  };
}

export default async function Page() {
  const t = await getTranslations('App.(App).ProfileStudent.Page');
  const me = await requireCurrentUser();
  const petsData = await callApiWithCookie(`/api/users/me/pets`, 'GET');
  const postsData = await callApiWithCookie(`/api/users/${me.id}/posts`, 'GET');
  if (!petsData.ok || !postsData.ok) {
    if (petsData.status === 401 || postsData.status === 401)
      redirect('/login');
    if (postsData.status === 404)
      return (NotFound());
  }

  let posts = postsData.data.posts;
  let cursor = postsData;
  console.log("cursor.data = ", cursor.data);
  
  while (cursor.data.hasMore) {
    cursor = await callApiWithCookie(`/api/users/${me.id}/posts?cursor=${postsData.data.nextCursor}`, "GET");
    if (!cursor.ok) {
      if (cursor.status === 401)
        redirect('/login');
      if (cursor.status === 404)
        return (NotFound());
      if (cursor.status === 400)
        return (BadRequest());
    }
    const last20Posts = cursor.data.posts;
    console.log ("last 20 posts = ", last20Posts);
    posts = posts.concat(last20Posts);
  }


  return (
    <main className="flex flex-col items-start item-centerjustify-center gap-6 px-6 py-12 min-h-screen max-w-2xl mx-auto">
      <StudentCard
        id={me.id}
        username={me.username}
        avatarUrl={getImageUrl(me.avatar)}
        bio={me.bio}
        myId={me.id}
      />

      <h2 className="font-display text-3xl font-bold pt-4">{t("pets")}</h2>
      <div className="flex flex-wrap gap-2 w-full">
        {petsData.data.map((i: any) => (
          <div key={i.id}>
            <MiniPetCard
              id={i.id}
              name={i.name}
              avatarUrl={getImageUrl(i.avatar)}
            />
          </div>
        ))}
        <AddPetCard />
      </div>

      <h2 className="font-display text-3xl font-bold pt-4">
        {t("latestPosts")}
      </h2>
      {/* ici c'est les mockpost comme sur le feed, a connecter avec le back later*/}

      <div className="flex flex-col gap-6 w-full">
        {posts.map((i: any) => (
          <div key={i.id} id={`post-${i.id}`}>
            <PostCard myId={me.id} post={i} bordered={true} />
          </div>
        ))}
      </div>
    </main>
  );
}