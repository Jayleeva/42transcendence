// la page de profil d'un pet, avec ses infos et ses posts
// ici on mettra une condition ds le code pour differencier si c'est le pet de l'user ou pas 
// ( pour pouvoir modifier ou pas les infos du pet )

import BadRequest from '@/app/bad-request';
import NotFound from '@/app/not-found';
import PetCard from '@/components/features/PetCard';
import PhotoGallery from '@/components/features/PhotoGallery';
import { requireCurrentUser } from '@/lib/getMe';
import { callApiWithCookie } from '@/utils/functions/callApiWithCookie';
import { getTranslations } from 'next-intl/server';
import { getImageUrl } from '@/utils/functions/getImageUrl';
import { redirect } from 'next/navigation';
import BackButton from '@/components/ui/BackButton';

export async function generateMetadata() {
    const t = await getTranslations('App.(App).Pet.[Id].Page');

    return {
        title: t('title'),
    };
}

export default async function Page({
  params,
  }: {
  params: Promise<{ 'id': string }>;
  }) {
  const t = await getTranslations('App.(App).Pet.[Id].Page');

  // 1. On attend la résolution de params et on extrait 'user-id' dans la variable userId
  const { 'id': petId } = await params;
  
  const me = await requireCurrentUser();
  const petData = await callApiWithCookie(`/api/pets/${petId}`, 'GET');
  console.log("recieved petdata for searched pet = " + JSON.stringify(petData));
  if (!petData.ok) {
    if (petData.status === 401)
      redirect('/login');
    if (petData.status === 404) {
      return (NotFound());
    }
  }

  const isOwner = petData.data.owner.id === me.id ? true : false;

  return (
    <main className="px-4 pt-4">
      <BackButton />
      <div className="flex flex-col gap-6 px-6 py-12 min-h-screen max-w-2xl mx-auto">
    <h1 className="font-display text-6xl font-bold text-center">{petData.data.name} </h1>
      <PetCard 
        id={petData.data.id} 
        type={petData.data.type} 
        race={petData.data.race} 
        avatarUrl={getImageUrl(petData.data.avatar)} 
        birthDate={petData.data.birthDate} 
        bio={petData.data.bio} 
        isOwner={isOwner}
        ownerID={petData.data.owner.id}
        ownerUsername={petData.data.owner.username} >
      </PetCard>
    <h2 className="font-display text-3xl font-bold pt-4">{t('photoGallery')}</h2>
    <PhotoGallery petName={petData.data.name} petId={petData.data.id} isOwner={isOwner} />
    {/* <PetList pets={petData?.pets} isOwner={petData?.isOwner} /> */}
    </div>
    </main>
  );
}