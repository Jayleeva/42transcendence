// page de parametre de l'etudiant ( modification de ses infos, ajout de bio, photo de profil, etc )

import { redirect } from 'next/navigation';
import BackButton from '@/components/ui/BackButton';
import PrefilledForm from '@/components/features/form/PrefilledForm';
import { detailedProfileFormFields, detailedProfileConf } from '@/utils/types/detailedProfileForm';
import { callApiWithCookie } from '@/utils/functions/callApiWithCookie';
import { StudentProfileFormState } from '@/utils/interfaces/ProfileFormStates';
import EditPasswordForm from '@/components/features/form/EditPasswordForm';
import DeleteButton from '@/components/ui/DeleteButton';
import { getTranslations } from 'next-intl/server';
import notFound from '@/app/not-found';

export async function generateMetadata() {
  const t = await getTranslations('App.(App).ProfileStudent.Settings.Page');

  return {
    title: t('metadataTitle'),
  };
}

export default async function Page() {
  const t = await getTranslations('App.(App).ProfileStudent.Settings.Page');
  const tForm = await getTranslations('Utils.Types.DetailedProfileForm');
  const userData = await callApiWithCookie('/api/users/me', 'GET');

  if (!userData.ok) {
    if (userData.status === 401)
      redirect('/login');
    if (userData.status === 404)
      notFound();
  }
  const meData = await callApiWithCookie('/api/auth/me', 'GET');
  if (!meData.ok) {
    if (meData.status === 401)
      redirect('/login');
    if (meData.status === 404)
    notFound();
  }
  return (
    <main className="flex flex-1 flex-col px-4 pt-4 pb-20">
      <BackButton />
       <div className="mx-auto flex w-full max-w-md flex-col gap-8 pt-4">
        <h1 className="font-display text-5xl font-bold text-center">
          {t('title')}
        </h1>

        <PrefilledForm<StudentProfileFormState> fields={detailedProfileFormFields(tForm)} miniconf={detailedProfileConf(tForm)} endpoint={"/api/users/me"} initialData={userData.data} />

        <section className="flex flex-col gap-4">
          <h2 className="font-bold">{t('changePassword')}</h2>
          <EditPasswordForm disabled={meData.data?.hasPassword !== true} />
        </section>

        <DeleteButton endpoint='/api/users/me' url='/login'/>
        </div>
    </main>
  );
}