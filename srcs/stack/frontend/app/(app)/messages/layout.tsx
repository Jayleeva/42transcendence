// le layout specifique pour la messagerie avec les 2 colonnes

import { ConversationItemProps } from '@/components/features/ConversationItem';
import ConversationList from '@/components/layout/ConversationList';
import SearchBar from '@/components/ui/SearchBar';
import { getTranslations, getLocale } from 'next-intl/server';
import { requireCurrentUser } from '@/lib/getMe';
import { callApiWithCookie } from '@/utils/functions/callApiWithCookie';
import { formatTime } from '@/utils/functions/formatTime';
import { redirect } from 'next/navigation';

export default async function MessagesLayout({ children }: { children: React.ReactNode }) {
  const t = await getTranslations('App.(App).Messages.Layout');
  const locale = await getLocale();

  const me = await requireCurrentUser();
  const myId = me.id;

  const convData = await callApiWithCookie('/api/conversations', 'GET');
  if (!convData.ok) {
    if (convData.status === 401) {
      redirect('/login');
    }
  }
  console.log("convData = ", convData.data);

  const initialConversations: ConversationItemProps[] = (convData.data ?? []).map((conv: any) => {
    const other = conv.members[0].id !== myId ? conv.members[0] : conv.members[1];
    return {
      id: conv.id,
      other,
      isOnline: other.isOnline ?? false,
      hasUnreadMessages: conv.hasUnreadMessages ?? false,
      time: conv.lastMessage
        ? formatTime(conv.lastMessage.time, locale)
        : formatTime(conv.createdAt, locale),
      lastMessageId: conv.lastMessage?.id ? String(conv.lastMessage.id) : null,
      lastMessageSenderId: conv.lastMessage?.sender ? String(conv.lastMessage.sender) : null,
    };
  });

  return (
    <div className="mx-auto grid h-[calc(100dvh-7rem)] w-full max-w-7xl grid-cols-1 gap-6 px-4 py-4 md:grid-cols-3">
      
      {/* COLONNE GAUCHE : 1/3 */}
      <aside className="flex min-h-0 flex-col gap-4">
        <SearchBar placeholder={t('searchUser')} aria-label="Rechercher une personne" />
        <ConversationList initialConversations={initialConversations} myId={myId} locale={locale} />
      </aside>

      {/* COLONNE DROITE : 2/3 */}
      <section className="flex min-h-0 flex-col rounded-lg border border-brand md:col-span-2">
        {children}
      </section>
    </div>
  );
}


{/* 

    h-[calc(100dvh-7rem)] = 100% de la hauteur de la fenetre et 
    on eleve 7 rem pour la navbar et footer 
    hauteur dynamique egale a la hauteur totale de l'ecran visible

    max-w-7xl : Limite la largeur maximale à 80rem

    min-h-0 = astuce pour que ds le conteneur, ca force le defilement scroll interne
    et pas toute la page web du coup

    grid-cols-1 md:grid-cols-3 : 1 colonne sur mobile, 3 colonnes sur desktop

    3 col car 1/3 et 2/3
    1 col est la aside : occupe 1 part
    autre col section md:col-span-2 fusionne et occupe 2 parts 

*/}