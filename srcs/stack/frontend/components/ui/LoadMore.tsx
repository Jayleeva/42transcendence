'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import ChatBubble from '@/components/features/ChatBubble';
import Button from '@/components/ui/Button';
import { callApiWithCookie } from '@/utils/functions/callApiWithCookie';
import { formatTime } from '@/utils/functions/formatTime';
import { useTranslations } from 'next-intl';


type Message = {
  id: string;
  content: string;
  time: string;
  sender: string;
};

type MessageListProps = {
  convId: string;
  myId: string;
  locale: string;
  initialMessages: Message[];
  initialCursor: string | null;
  initialHasMore: boolean;
};

export default function MessageList({
  convId,
  myId,
  locale,
  initialMessages,
  initialCursor,
  initialHasMore,
}: MessageListProps) {
  const router = useRouter();
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [cursor, setCursor] = useState<string | null>(initialCursor);
  const [hasMore, setHasMore] = useState<boolean>(initialHasMore);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const t = useTranslations('Components.Ui.LoadMore');

  // Si tt chargé, si en cours, ou si pas de cursor on stop
  async function handleLoadMore() {
    if (!hasMore || isLoading || !cursor) return;

    setIsLoading(true);
    const res = await callApiWithCookie(
      `/api/conversations/${convId}/messages?cursor=${cursor}`,
      'GET'
    );

    if (!res.ok) {
      if (res.status === 401) router.push('/login');
      setIsLoading(false);
      return;
    }

    // On prend anciens mess recu et on les mets avant ceux deja affcihes
    // MAJ cursor et has more pour le back
    setMessages((prev) => [...res.data.messages, ...prev]);
    setCursor(res.data.nextCursor);
    setHasMore(res.data.hasMore);
    setIsLoading(false);
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto px-6 py-4">
      {hasMore && (
        <div className="flex justify-center py-2">
          <Button
            variant="outline"
            onClick={handleLoadMore}
            disabled={isLoading}
          >
            {isLoading ? t('Loading') : t('showMore')}
          </Button>
        </div>
      )}

      {messages.map((m) => (
        <ChatBubble
          key={m.id}
          message={m.content}
          time={formatTime(m.time, locale)}
          isOwn={m.sender === myId}
        />
      ))}
    </div>
  );
}
