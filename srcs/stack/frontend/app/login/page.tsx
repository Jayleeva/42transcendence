import Link from 'next/link';
import Button from '@/components/ui/Button';
import BackButton from '@/components/ui/BackButton';
import Form from '@/components/features/form/Form';
import { loginFormConf, loginFormInputs } from '@/utils/types/loginForm';

export const metadata={
    title:'Se connecter',
};

export default function Page() {
  return (
    <main className="flex min-h-screen items-center justify-center px-6 py-12">
      <div className="flex w-full max-w-md flex-col gap-6">
        <BackButton />
        <h1 className="font-display text-5xl font-bold text-center">
          Connectez-vous
        </h1>

        <Button>
          <a href={"/api/auth/42"}>Se connecter avec votre login 42</a>
        </Button>

        <div className="flex items-center gap-4">
          <hr className="flex-1 border-slate-300" />
          <span className="text-sm text-slate-500">ou</span>
          <hr className="flex-1 border-slate-300" />
        </div>

        <Form fields={loginFormInputs} conf={loginFormConf} toSave={false} url="/feed" />

        <p className="text-center text-sm">
          Pas de compte ?{' '}
          <Link href="/register" className="font-semibold underline">
            Créez-en un ici
          </Link>
        </p>
      </div>
    </main>
  );
}