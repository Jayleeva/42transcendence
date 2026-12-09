// la page pour creer un compte ( ou on met les infos basiques )
import Link from 'next/link';
import BackButton from '@/components/ui/BackButton';
import Form from '@/components/features/form/Form';
import { basicProfileConf, basicProfileFormInputs } from '@/utils/types/basicProfileForm';
import { useTranslations } from 'next-intl';
import { getTranslations } from 'next-intl/server';

export async function generateMetadata() {
  const t = await getTranslations('App.Register.Page');

  return {
    title: t('metadataTitle'),
  };
}


export default function Page() {
  const t = useTranslations('App.Register.Page');
  const tForm = useTranslations('Utils.Types.BasicProfileForm');

  // as const = instruction TypeScript
  // fige les valeurs de l'objet pour garantir que "submit" et "outline" traités comme 
  // valeurs exactes et non comme de simples chaînes de caractères modifiables.

  return (
    <main className="flex min-h-screen items-center justify-center px-6 py-12">
      <div className="flex w-full max-w-md flex-col gap-6">
          <BackButton />
          <h2 className="font-display text-5xl font-bold text-center">
            {t('title')}
          </h2>

          <Form fields={basicProfileFormInputs(tForm)} conf={basicProfileConf(tForm)} toSave={true} url='/login'/>

          <p className="text-center text-sm">
            {' '}
            <Link href="/login" className="font-semibold underline">
              {t('alreadyHaveAccount')}
            </Link>
          </p>
        </div>
    </main>
  );
}