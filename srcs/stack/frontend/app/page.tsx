// ici la page d'accueil de l'application ( landing page , se connecter ou creer un compte)

import Image from 'next/image';
import Link from 'next/link';
import Button from '@/components/ui/Button';
import Form from '@/components/features/form/Form';
import { loginFormConf, loginFormInputs } from '@/utils/types/loginForm';
import { useTranslations } from 'next-intl';


export default function Page() {
  const t = useTranslations('App.Page');
  const tForm = useTranslations('Utils.Types.LoginForm');

  return (
    <main className="flex min-h-screen w-full flex-col px-6 py-12 md:px-8 max-w-7xl mx-auto">
      <h1>
        <Image
          src="/banner.png"
          alt="Lauzanimo"
          width={400}
          height={120}
          priority
          className="h-auto w-[300px] md:w-[420px] mb-2"
        />
      </h1>

<div className="grid flex-1 grid-cols-1 gap-6 md:flex-none md:grid-cols-2">
        {/* COLONNE GAUCHE */}
        <div className="hidden md:flex md:flex-col md:justify-center">
          <div className="relative w-full h-[500px]">
            <Image
              src="/new-hero.png"
              alt="Patchwork Lauzanimo"
              fill
              sizes="50vw"
              priority
              className="object-contain"
            />
          </div>

          <p className="font-display text-2xl text-center mt-8 leading-none mx-auto max-w-lg">
            {t.rich('description', {
              bold: (chunks) => <span className="font-bold">{chunks}</span>
            })}
            <br />
            {t('invitation')}
          </p>
        </div>

        {/* COLONNE DROITE */}
        <div className="flex flex-col justify-center md:border-l-3 md:border-black md:px-8">
          <div className="mx-auto flex w-full max-w-md flex-col gap-4">
            <h2 className="font-display text-5xl font-bold text-center">
              {t('title')}
            </h2>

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
        </div>
      </div>
    </main>
  );
}