// page des autres utilisateurs ( consulter uniquement, on peut pas modif ou ajouter de photo )

import NotFound from "@/app/not-found";
import MiniPetCard from "@/components/features/MiniPetCard";
import StudentCard from "@/components/features/StudentCard";
import { callApiWithCookie } from "@/utils/functions/callApiWithCookie";
import { getNfriends } from "@/utils/functions/getNfriends";
import { redirect } from "next/navigation";
import { getTranslations } from 'next-intl/server';

// penser a passer isOwner={false}
// comme ca la card addpet apparait pas 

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
  // 1. On attend la résolution de params et on extrait 'user-id' dans la variable userId
  const { 'id': userId } = await params;
  
  const meData = await callApiWithCookie("/api/users/me", "GET");
  const isOwner = meData.data.id === userId ? true : false;
  // 2. On injecte userId directement dans l'URL de l'API
  const userData = await callApiWithCookie(`/api/users/${userId}`, 'GET');
  const petsData = await callApiWithCookie(`/api/users/${userId}/pets`, 'GET');
  
  console.log("recieved userdata for searched profile = " + JSON.stringify(userData));
  if (!userData) {
    return (NotFound());
  }

  return (
    <main className="flex flex-col items-start item-centerjustify-center gap-6 px-6 py-12 min-h-screen max-w-2xl mx-auto">
      <StudentCard id={userData.data.id} username={userData.data.username } photoUrl={userData.data.avatarUrl} bio={userData.data.bio} isOwner={isOwner}/> 

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {petsData.data.map((i:any) => (
          <div key={i.id}>
            <MiniPetCard id={i.id} name={i.name} />
          </div>
        ))}
      </div>
    </main>
  );
}
