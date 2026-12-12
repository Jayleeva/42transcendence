// page de profil du student, avec ses infos et ses pets

import AddPetCard from "@/components/features/AddPetCard";
import MiniPetCard from "@/components/features/MiniPetCard";
import StudentCard from "@/components/features/StudentCard";
import PostCard, { type Post } from "@/components/features/PostCard/PostCard";
import { redirect } from 'next/navigation';
import { callApiWithCookie } from '@/utils/functions/callApiWithCookie';
import { getImageUrl } from "@/utils/functions/getImageUrl";
import { requireCurrentUser } from "@/lib/getMe";



export const metadata={
    title:'Profil',
};

export default async function Page() {
  const me = await requireCurrentUser();
  const petsData = await callApiWithCookie(`/api/users/me/pets`, 'GET');

  if (!petsData.ok) {
    if (petsData.status === 401)
          redirect('/login');
  }

  return (
    <main className="flex flex-col items-start item-centerjustify-center gap-6 px-6 py-12 min-h-screen max-w-2xl mx-auto">
      <StudentCard id={me.id} username={me.username } avatarUrl={getImageUrl(me.avatar)} bio={me.bio} myId={me.id}/> 
      
      <h2 className="font-display text-3xl font-bold pt-4">Animaux</h2>
      <div className="flex flex-wrap gap-2 w-full">
        {petsData.data.map((i:any) => (
          <div key={i.id}>
            <MiniPetCard id={i.id} name={i.name} avatarUrl={getImageUrl(i.avatar)}/>
          </div>
        ))}
      <AddPetCard />
      </div>
      
      <h2 className="font-display text-3xl font-bold pt-4">Derniers posts</h2>
      {/* ici c'est les mockpost comme sur le feed, a connecter avec le back later*/}
      <div className="flex flex-col gap-6 w-full">

      </div>
    </main>
  );
}
 
//        {MOCK_POSTS.map((post) => (
//          <PostCard key={post.id} post={post} bordered={true} />
//        ))}