// Page de messagerie (partie conversation entre 2 users)

import Avatar from '@/components/ui/Avatar';
import MessageInput from '@/components/features/MessageInput';
import { callApiWithCookie } from '@/utils/functions/callApiWithCookie';
import { redirect } from 'next/navigation';
import BadRequest from '@/app/bad-request';
import NotFound from '@/app/not-found';
import { getLocale, getTranslations } from 'next-intl/server';
import { requireCurrentUser } from '@/lib/getMe';
import MessageList from '@/components/features/MessageList';
import Link from 'next/link';


export async function generateMetadata() {
    const t = await getTranslations('App.(App).Messages.[Id].Page');

    return {
        title: t('metadataTitle'),
    };
}

export default async function Page({
  params,
  }: {
  params: Promise<{ 'id': string }>;
  }) {
  const locale = await getLocale();
  const { 'id': convId } = await params;

  const me = await requireCurrentUser();
  const convData = await callApiWithCookie(`/api/conversations/${convId}`, "GET");

  const myId = me.id;
  const other = convData.data.members[0].id !== myId ? convData.data.members[0] : convData.data.members[1];
  const messagesData = await callApiWithCookie(`/api/conversations/${convId}/messages`, "GET");
  console.log("messagedData = ", messagesData);
  if (!convData.ok || !messagesData.ok) {
    if (convData.status === 401 || messagesData.status === 401)
      redirect('/login');
    if (convData.status === 404 || messagesData.status === 404)
      return (NotFound());
    if (convData.status === 400 || messagesData.status === 400)
      return (BadRequest()); // RECEIVER_ID_REQUIRED / INVALID, CANNOT MESSAGE YOURSELF,CONVERSATION ID INVALID, MESSAGE CONTENT REQUIRED - INVALID, MESSAGE CONTENT TOO LONG
    // if 403
  }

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

      <MessageInput convId={convId} />
    </>
  );
}