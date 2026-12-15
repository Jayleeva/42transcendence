// Page de login

import Link from 'next/link';
import Button from '@/components/ui/Button';
import BackButton from '@/components/ui/BackButton';
import Form from '@/components/features/form/Form';
import { loginFormConf, loginFormInputs } from '@/utils/types/loginForm';
import { useTranslations } from 'next-intl';
import { getTranslations } from 'next-intl/server';

export async function generateMetadata() {
  const t = await getTranslations('App.Login.Page');

  return {
    title: t('metadataTitle'),
  };
}

export default function Page() {
  const t = useTranslations('App.Login.Page');
  const tForm = useTranslations('Utils.Types.LoginForm');

  return (
    <main className="flex min-h-screen items-center justify-center px-6 py-12">
      <div className="flex w-full max-w-md flex-col gap-6">
        <BackButton />
        <h1 className="font-display text-5xl font-bold text-center">
          {t('title')}
        </h1>

        <Button>
          <a href={"/api/auth/42"}>{t('loginWith42')}</a>
        </Button>

        <div className="flex items-center gap-4">
          <hr className="flex-1 border-slate-300" />
          <span className="text-sm text-slate-500">{t('or')}</span>
          <hr className="flex-1 border-slate-300" />
        </div>

        <Form fields={loginFormInputs(tForm)} conf={loginFormConf(tForm)} toSave={false} url='/feed'/>

        <p className="text-center text-sm">
          {t('noAccount')}{' '}
          <Link href="/register" className="font-semibold underline">
            {t('createAccount')}
          </Link>
        </p>
      </div>
    </main>
  );
}