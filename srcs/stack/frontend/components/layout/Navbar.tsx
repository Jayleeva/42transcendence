// Navigation bar 

import Link from "next/link";
import { Bell, CirclePlus, House, Mail, Search } from 'lucide-react';
import UserMenu from '@/components/layout/UserMenu';
import SearchModal from "@/components/ui/SearchModal";
import NotifModal from "../ui/NotifModal";
import CreatePostModal from "../ui/CreatePostModal";
import { redirect } from "next/navigation";
import { callApiWithCookie } from "@/utils/functions/callApiWithCookie";
import { requireCurrentUser } from "@/lib/getMe";
import { getLocale, getTranslations } from 'next-intl/server';

export default async function Navbar() {
  const t = await getTranslations('Components.Layout.Navbar');
  const me = await requireCurrentUser();
  const locale = await getLocale();
  // tableau pour creer les boutons
  // url de dest, texte descrip, l'icone ( importé de lucide-react )

  const links = [
    { href: '/feed', label: t('home'), Icon: House },
    { href: '/messages', label: t('messages'), Icon: Mail },
  ];

  return (
    <nav className="flex w-full items-center justify-between bg-brand px-4 py-3 text-white sm:justify-center sm:gap-10 sm:px-6">
      {links.map(({ href, label, Icon }) => (
        <Link key={href} href={href} aria-label={label} className="shrink-0 hover:opacity-70">
          <Icon className="h-6 w-6 sm:h-8 sm:w-8" />
        </Link>
      ))}
    <CreatePostModal me={me}/>
    <NotifModal locale={locale}/>
    <SearchModal />
    <UserMenu />
    </nav>
  );
}

// meme technique que pour le form, on passe par une map()

// key={href} est l'identifiant unique pour react 
// React utilise cette key pour mettre à jour uniquement l'élément concerné

// href={href} est l'url de destination du lien. Variable extraite du tableau links.

// aria-label={label}. Indique le nom du lien aux lecteurs d'écran pour l'accessibilité
// car le bouton ne contient qu'une icône et pas de texte visible
// et aussi pour le SEO