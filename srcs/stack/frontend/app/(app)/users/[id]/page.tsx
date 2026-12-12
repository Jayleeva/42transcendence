// page des autres utilisateurs ( consulter uniquement, on peut pas modif ou ajouter de photo )

import BadRequest from "@/app/bad-request";
import NotFound from "@/app/not-found";
import MiniPetCard from "@/components/features/MiniPetCard";
import PostCard from "@/components/features/PostCard/PostCard";
import StudentCard from "@/components/features/StudentCard";
import { requireCurrentUser } from "@/lib/getMe";
import { callApiWithCookie } from "@/utils/functions/callApiWithCookie";
import { getImageUrl } from "@/utils/functions/getImageUrl";
import { redirect } from "next/navigation";

// penser a passer isOwner={false}
// comme ca la card addpet apparait pas 

export const metadata={
    title:'Profil',
};

export default async function Page({
  params,
  }: {
  params: Promise<{ 'id': string }>;
  }) {
  // 1. On attend la résolution de params et on extrait 'user-id' dans la variable userId
  const { 'id': userId } = await params;
  
  const me = await requireCurrentUser();
  const userData = await callApiWithCookie(`/api/users/${userId}`, 'GET');
  const petsData = await callApiWithCookie(`/api/users/${userId}/pets`, 'GET');
  const postsData = await callApiWithCookie(`/api/users/${userId}/posts`, 'GET');
  if (!petsData.ok || !postsData.ok) {
    if (petsData.status === 401 || postsData.status === 401)
      redirect('/login');
    if (postsData.status === 404)
      return (NotFound());
  }

  if (!userData.ok || !petsData.ok) {
    if (userData.status === 401 || petsData.status === 401)
          redirect('/login');
    if (userData.status === 404 || petsData.status === 404) {
      return (NotFound());
    }
  }

  let posts = postsData.data.posts;
  let cursor = postsData;
  console.log("cursor.data = ", cursor.data);
  
  while (cursor.data.hasMore) {
    cursor = await callApiWithCookie(`/api/users/${userId}/posts?cursor=${postsData.data.nextCursor}`, "GET");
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
      <StudentCard id={userData.data.id} username={userData.data.username } avatarUrl={getImageUrl(userData.data.avatar)} bio={userData.data.bio} myId={me.id}/> 

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {petsData.data.map((i:any) => (
          <div key={i.id}>
            <MiniPetCard id={i.id} name={i.name} avatarUrl={i.avatar} />
          </div>
        ))}
      </div>

      <h2 className="font-display text-3xl font-bold pt-4">Derniers posts</h2>
      {/* ici c'est les mockpost comme sur le feed, a connecter avec le back later*/}

      <div className="flex flex-col gap-6 w-full">
        {posts.map((i:any) => (
          <div key={i.id}>
            <PostCard myId={me.id} post={i} bordered={true}/>
          </div>
        ))}
      </div>
    </main>
  );
}
