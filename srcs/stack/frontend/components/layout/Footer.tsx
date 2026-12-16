// Footer

import Link from 'next/link';
import LanguageMenu from './LanguageMenu';
import { useTranslations } from 'next-intl';

export default function Footer() {
  const t = useTranslations('Components.Layout.Footer');

  const links = [
    { href: '/feed', label: t('feed') },
    { href: '/privacy', label: t('privacyPolicy') },
    { href: '/terms', label: t('termsOfService') },
    { href: '/team', label: t('team') },
    { href: '/contact', label: t('contact') },
  ];

  return (
    <footer className="fixed bottom-0 inset-x-0 z-50 border-t border-slate-200 bg-slate-100 px-6 py-3 text-sm text-slate-600">
      <ul className="flex flex-wrap items-center justify-center gap-x-6 gap-y-1">
        {links.map(({ href, label }) => (
          <li key={href}>
            <Link href={href} className="hover:underline">
              {label}
            </Link>
          </li>
        ))}
        <li>
          <LanguageMenu />
        </li>
      </ul>
    </footer>
  );
}