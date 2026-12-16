// Layout general du site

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
      <body className="pb-18 md:pb-12">
        <NextIntlClientProvider>
          {children}
          <Footer />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
