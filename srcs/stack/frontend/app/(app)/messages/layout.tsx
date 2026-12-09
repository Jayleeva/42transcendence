// le layout specifique pour la messagerie avec les 2 colonnes 

import ConversationItem, { ConversationItemProps } from '@/components/features/ConversationItem';
import SearchBar from '@/components/ui/SearchBar';
import { useTranslations } from 'next-intl';

import { callApiWithCookie } from '@/utils/functions/callApiWithCookie';
import { formatTime } from '@/utils/functions/formatTime';
import { redirect } from 'next/navigation';

export default async function MessagesLayout({ children }: { children: React.ReactNode }) {

  const meData = await callApiWithCookie("/api/users/me", "GET");
  const convData = await callApiWithCookie("/api/conversations", "GET");
  if (!meData.ok || !convData.ok) {
    if (convData.status === 401 || meData.status === 401)
      redirect('/login');
  }
  const myId = meData.data.id;

  const conversations : ConversationItemProps[] = [];
  for (const conv of convData.data) {
    const other = conv.members[0].id !== myId ? conv.members[0] : conv.members[1];
    const isOnline = _isOnline();
    const hasUnreadMessages = _hasUnreadMessages();
    const time = conv.lastMessage ? formatTime(conv.lastMessage.time) : formatTime(conv.createdAt);
    const formatedConv = {id: conv.id, username: other.username, avatarUrl: other.avatarUrl, time: time, isOnline : isOnline, hasUnreadMessages: hasUnreadMessages};
    conversations.push(formatedConv);
  }

export default function MessagesLayout({ children }: { children: React.ReactNode }) {
  const t = useTranslations('App.(App).Messages.Layout');

  return (
    <div className="mx-auto grid h-[calc(100dvh-7rem)] w-full max-w-7xl grid-cols-1 gap-6 px-4 py-4 md:grid-cols-3">
      {/* COLONNE GAUCHE : 1/3 */}
      <aside className="flex min-h-0 flex-col gap-4">
        <SearchBar placeholder={t('searchUser')} aria-label="Rechercher une personne" />

        <nav aria-label="Conversations" className="min-h-0 flex-1 overflow-y-auto rounded-lg bg-slate-100">
          {conversations.map((c: ConversationItemProps) => (
            <ConversationItem key={c.id} id={c.id} username={c.username} avatarUrl={c.avatarUrl} time={c.time} isOnline={c.isOnline} hasUnreadMessages={c.hasUnreadMessages} />
          ))}
        </nav>
      </aside>

      {/* COLONNE DROITE : 2/3 */}
      <section className="flex min-h-0 flex-col rounded-lg border border-brand md:col-span-2">
        {children}
      </section>
    </div>
  );
}

function _hasUnreadMessages() {
  return false;
}

function _isOnline() {
  return false;
}

{/* 

    h-[calc(100dvh-7rem)] = 100% de la hauteur de la fenetre et on eleve 7 rem 
    navbar et footer ? 

    min-h-0 = astuce pour que ds le conteneur, ca force le defilement scroll interne
    et pas toute la page web du coup
    
    Attention ici : le responsive est moyennement geré
    check si on fait disparaitre la colonne de gauche, mais du coup comment on accede aux conv ? 
    check comment faire un truc clean 

    maybe : utiliser usePathname() ??? j'ai pas compris comment for now
    
*/}