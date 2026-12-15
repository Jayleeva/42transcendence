// Page de creation d'un pet avec tte les infos 

import BackButton from '@/components/ui/BackButton';
import Form from '@/components/features/form/Form';
import { petCreateFormConf, petFormFields } from '@/utils/types/PetForm';
import { useTranslations } from 'next-intl';
import { getTranslations } from 'next-intl/server';

export async function generateMetadata() {
  const t = await getTranslations('App.(App).Pet.Create.Page');

  return {
    title: t('metadataTitle'),
  };
}

export default function Page() {
  const t = useTranslations('App.(App).Pet.Create.Page');
  const tForm = useTranslations('Utils.Types.PetForm');
  const tPetTypes = useTranslations('Lib.PetTypes');

  return (
    <main className="flex flex-1 flex-col px-4 pt-4 pb-12">
      <BackButton />
      <div className="mx-auto flex w-full max-w-md flex-col gap-8 pt-4">
        <h1 className="font-display text-5xl font-bold text-center">
          {t('title')}
        </h1>

        <Form
        fields={petFormFields(tForm, tPetTypes)}
        conf={petCreateFormConf(tForm)} toSave={true} url='/profile-student'
        />
      </div>
    </main>
  );
}
