// test de page erreur 404 personnalisée 

import BackButton from "@/components/ui/BackButton"
import Link from "next/dist/client/link";
import Image from 'next/image';
import { useTranslations } from 'next-intl';

export default function NotFound() {
    return <NotFoundContent />;
}

function NotFoundContent() {
    const t = useTranslations('App.NotFound');

    return (
        <main data-hide-footer className="flex min-h-screen w-full flex-col px-6 py-12 md:px-8 max-w-7xl mx-auto">
            <BackButton />
            <div>
                <h1>
                    <Image
                        src="/404_dog.webp"
                        alt="404 Error"
                        width={600}
                        height={400}
                        priority
                        className="items-center justify-center mx-auto"
                    />
                </h1>
                <h2 className="font-display text-5xl font-bold text-center">
                    {t('title')}
                </h2>
                <p className="font-display text-3xl text-center">
                    {t.rich('description', {
                        link: (chunks) => (
                            <Link href="/" className="underline">
                                {chunks}
                            </Link>
                        )
                    })}
                </p>
            </div>
        </main>
    );
}

{/* 
    t.rich : pour detecter les balises ds les trad
    La fonction (chunks) => <Link href="/">{chunks}</Link> récupère le texte
    et le met ds le composant link souligné (peu importe la langue du user)
*/}