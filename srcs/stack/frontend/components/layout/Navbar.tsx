// Navigation bar 

import Link from "next/link";
import { Bell, CirclePlus, House, Mail, Search } from 'lucide-react';
import UserMenu from '@/components/layout/UserMenu';
import SearchModal from "@/components/ui/SearchModal";
import NotifModal from "../ui/NotifModal";
import CreatePostModal from "../ui/CreatePostModal";
import { redirect } from "next/navigation";
import { callApiWithCookie } from "@/utils/functions/callApiWithCookie";

// tableau pour creer les boutons
// url de dest, texte descrip, l'icone ( importé de lucide-react )

const links = [
  { href: '/feed', label: 'Accueil', Icon: House },
  { href: '/messages', label: 'Messages', Icon: Mail },
];

export default async function Navbar() {
  const meData = await callApiWithCookie("/api/users/me" , "GET");
  if (!meData.ok) {
    if (meData.status === 401)
      redirect('/login');
  }
  return (
    <nav className="flex items-center justify-center gap-10 bg-brand px-6 py-3 text-white ">
      {links.map(({ href, label, Icon }) => (
        <Link key={href} href={href} aria-label={label} className="hover:opacity-70">
          <Icon size={32} />
        </Link>
      ))}
    <CreatePostModal author={meData.data}/>
    <NotifModal />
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