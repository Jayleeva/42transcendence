// Page de modification de profil d'un pet

import BackButton from '@/components/ui/BackButton';
import PrefilledForm from '@/components/features/form/PrefilledForm';
import { petEditFormConf, petFormFields } from '@/utils/types/PetForm';
import { callApiWithCookie } from '@/utils/functions/callApiWithCookie';
import { PetProfileFormState } from '@/utils/interfaces/ProfileFormStates';
import DeleteButton from '@/components/ui/DeleteButton';
import { getTranslations } from 'next-intl/server';
import { redirect, notFound } from 'next/navigation';
import { useTranslations } from "next-intl";
import { translateErrors } from '@/utils/functions/translateErrors';

export async function generateMetadata() {
    const t = await getTranslations('App.(App).Pet.[Id].Edit.Page');

    return {
        title: t('title'),
    };
}

export default async function Page({
  params,
  }: {
  params: Promise<{ 'id': string }>;
  }) {
  const t = await getTranslations('App.(App).Pet.[Id].Edit.Page');
  const tErrors = useTranslations('Errors');
  const tForm = await getTranslations('Utils.Types.PetForm');
  const tPetTypes = await getTranslations('Lib.PetTypes');

  const { 'id': petId } = await params;
  const endpoint = `/api/pets/${petId}`;
  const url = `/pet/${petId}`;

  const petData = await callApiWithCookie(endpoint, 'GET');

  if (!petData.ok) {
    alert(translateErrors(petData.data?.errors, tErrors));
    if (petData.status === 401) redirect('/login');
    if (petData.status === 404) notFound();
    if (petData.status === 400) redirect('/400');
    return;
  }

  return (
    <main className="flex flex-1 flex-col px-4 pt-4 pb-12">
      <BackButton />
       <div className="mx-auto flex w-full max-w-md flex-col gap-8 pt-4">
        <h1 className="font-display text-5xl font-bold text-center">
          {t('title')}
        </h1>

        <PrefilledForm<PetProfileFormState>
          fields={petFormFields(tForm, tPetTypes)}
          miniconf={petEditFormConf(tForm)}
          endpoint={endpoint}
          initialData={petData.data}
          />

        <DeleteButton endpoint={endpoint} url='/profile-student'/>
      </div>
    </main>
  );
}