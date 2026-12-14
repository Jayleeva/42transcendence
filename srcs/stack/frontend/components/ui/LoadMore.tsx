'use client';

import { useRouter } from 'next/navigation';
import ChatBubble from '@/components/features/ChatBubble';
import Button from '@/components/ui/Button';
import { callApiWithCookie } from '@/utils/functions/callApiWithCookie';
import { formatTime } from '@/utils/functions/formatTime';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useSocket } from '@/websocket/socketContext';
import { useTranslations } from 'next-intl';


export type Message = {
  id: string;
  content: string;
  time: string;
  sender: string;
};

export type MessageListProps = {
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
  const { socket } = useSocket();
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [cursor, setCursor] = useState<string | null>(initialCursor);
  const [hasMore, setHasMore] = useState<boolean>(initialHasMore);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const t = useTranslations('Components.Ui.LoadMore');

  const containerRef = useRef<HTMLDivElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const isFirstRender = useRef(true);
  // Stocke les dimensions exactes juste avant une pagination
  const scrollSnapshotRef = useRef<{ scrollHeight: number; scrollTop: number } | null>(null);

  // S'exécute SYNCHRONEMENT avant l'affichage à l'écran (évite tout saut sur Firefox)
  useLayoutEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // Cas 1 : On vient de charger d'anciens messages ("Afficher plus")
    if (scrollSnapshotRef.current) {
      const { scrollHeight: prevHeight, scrollTop: prevTop } = scrollSnapshotRef.current;
      const heightDiff = container.scrollHeight - prevHeight;
      container.scrollTop = prevTop + heightDiff;
      scrollSnapshotRef.current = null;
      return;
    }

    // Cas 2 : Premier chargement ou nouveau message reçu
    bottomRef.current?.scrollIntoView({
      behavior: isFirstRender.current ? 'instant' : 'smooth',
    });
    isFirstRender.current = false;
  }, [messages]);

  // Écoute des nouveaux messages en direct via WebSocket
  useEffect(() => {
    if (!socket) return;

    const handleNewMessage = (payload: {
      conversationId: string;
      message: Message;
    }) => {
      if (String(payload.conversationId) !== String(convId)) return;

      setMessages((prev) => {
        if (prev.some((m) => String(m.id) === String(payload.message.id))) {
          return prev;
        }
        return [...prev, payload.message];
      });
    };

    socket.on('newMessage', handleNewMessage);

    return () => {
      socket.off('newMessage', handleNewMessage);
    };
  }, [socket, convId]);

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

    // On capture la position exacte JUSTE AVANT de modifier l'état React
    if (containerRef.current) {
      scrollSnapshotRef.current = {
        scrollHeight: containerRef.current.scrollHeight,
        scrollTop: containerRef.current.scrollTop,
      };
    }

    setMessages((prev) => [...res.data.messages, ...prev]);
    setCursor(res.data.nextCursor);
    setHasMore(res.data.hasMore);
    setIsLoading(false);
  }

  return (
    <div
      ref={containerRef}
      style={{ overflowAnchor: 'none' }}
      className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto px-6 py-4"
    >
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

      <div ref={bottomRef} />
    </div>
  );
}
