// Page de messagerie (partie conversation entre 2 users)

import Avatar from '@/components/ui/Avatar';
import MessageInput from '@/components/features/MessageInput';
import { callApiWithCookie } from '@/utils/functions/callApiWithCookie';
import { redirect, notFound } from 'next/navigation';
import { getLocale, getTranslations } from 'next-intl/server';
import { requireCurrentUser } from '@/lib/getMe';
import MessageList from '@/components/features/MessageList';
import Link from 'next/link';
import { translateErrors } from '@/utils/functions/translateErrors';

export async function generateMetadata() {
  const t = await getTranslations('App.(App).Messages.[Id].Page');

  return {
    title: t('metadataTitle'),
  };
}

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const tErrors = await getTranslations('Errors');
  const locale = await getLocale();
  const { id: convId } = await params;

  const me = await requireCurrentUser();
  const convData = await callApiWithCookie(`/api/conversations/${convId}`, 'GET');
  if (!convData.ok) {
    // 403 ne redirige pas par choix
    alert(translateErrors(convData.data?.errors, tErrors));
    if (convData.status === 401) redirect('/login');
    if (convData.status === 404) notFound();
    if (convData.status === 400) redirect('/400');
    return;
  }

  const messagesData = await callApiWithCookie(`/api/conversations/${convId}/messages`, 'GET');
  if (!messagesData.ok) {
    // 403 ne redirige pas par choix
    alert(translateErrors(messagesData.data?.errors, tErrors));
    if (messagesData.status === 401) redirect('/login');
    if (messagesData.status === 404) notFound();
    if (messagesData.status === 400) redirect('/400');
    return;
  }

  const myId = me.id;
  const other =
    convData.data.members[0].id !== myId
      ? convData.data.members[0]
      : convData.data.members[1];

  // Vérification initiale : est-ce que `other` est toujours dans ma liste d'amis ?
  const friendsRes = await callApiWithCookie(`/api/users/${myId}/friends`, 'GET');
  const friendsList = friendsRes.ok ? (friendsRes.data ?? []) : [];
  const initialIsFriend = friendsList.some((friend: any) => friend.id === other.id);

  return (
    <>
      <header className="flex items-center gap-3 border-b border-brand px-6 py-4">
        <Avatar size="sm" src={other.avatar} alt={other.username} />
        <Link
          href={`/users/${other.id}`}
          className="font-semibold text-brand hover:underline"
        >
          {other.username}
        </Link>
      </header>

      <MessageList
        convId={convId}
        myId={myId}
        locale={locale}
        initialMessages={messagesData.data.messages}
        initialCursor={messagesData.data.nextCursor}
        initialHasMore={messagesData.data.hasMore}
      />

      <MessageInput
        convId={convId}
        myId={myId}
        otherUserId={other.id}
        initialIsFriend={initialIsFriend}
      />
    </>
  );
}
