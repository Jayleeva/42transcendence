// la structure globale ( police, onglet etc ...)

import '@/app/globals.css';
import Footer from '@/components/layout/Footer';
import { dongle } from '@/lib/fonts';

import type { Metadata } from 'next';
import { NextIntlClientProvider } from 'next-intl';
import { getLocale, getTranslations } from 'next-intl/server';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('App.Layout');

  return {
    title: {
      default: 'Lauzanimo',
      template: '%s | Lauzanimo',
    },
    description: t('description'),
  };
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const locale = await getLocale();

  return (
    <html lang={locale} className={dongle.variable}>
      <body>
        <NextIntlClientProvider>
          {children}
          <Footer />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}

/* 
dongle.variable est une classe générée par Next qui définit 
la variable CSS --font-dongle sur toute la page. 
C’est elle que @theme inline relie ensuite à font-display.
*/