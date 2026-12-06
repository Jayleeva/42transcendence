// messagerie generale ? avec les user connectes et conversation ouvertes

import ChatBubble from "@/components/features/ChatBubble";
import { useTranslations } from 'next-intl';
import { getTranslations } from 'next-intl/server';

export async function generateMetadata() {
  const t = await getTranslations('App.(App).Messages.Page');

  return {
    title: t('metadataTitle'),
  };
}

export default function Page() {
  const t = useTranslations('App.(App).Messages.Page');

  return (
    <main className="min-h-screen px-6 py-12 md:px-8 max-w-7xl mx-auto">
      <h1 className="font-display text-3xl italic text-center">
        {t('selectUser')}
      </h1>

    </main>
  );
}