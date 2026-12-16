// Le fichier qui etait a l'origine loadMore, et sur lequel la logique API a ete ajoutee

'use client';

import { useRouter } from 'next/navigation';
import ChatBubble from '@/components/features/ChatBubble';
import { callApiWithCookie } from '@/utils/functions/callApiWithCookie';
import { formatTime } from '@/utils/functions/formatTime';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useSocket } from '@/websocket/socketContext';
import { useTranslations } from 'next-intl';
import { translateErrors } from "@/utils/functions/translateErrors";
import LoadMoreButton from '@/components/ui/LoadMoreButton';
import notFound from '@/app/not-found';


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
  const tErrors = useTranslations('Errors');
  
  const { socket } = useSocket();
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [cursor, setCursor] = useState<string | null>(initialCursor);
  const [hasMore, setHasMore] = useState<boolean>(initialHasMore);
  const [isLoading, setIsLoading] = useState<boolean>(false);



  const containerRef = useRef<HTMLDivElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const isFirstRender = useRef(true);
  // Stocke les dimensions avant une pagination
  const scrollSnapshotRef = useRef<{ scrollHeight: number; scrollTop: number } | null>(null);

  // S'exécute avant l'affichage à l'écran (évite les sauts sur Firefox)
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
    const res = await callApiWithCookie(`/api/conversations/${convId}/messages?cursor=${cursor}`, 'GET');
    if (!res.ok) {
      // 403 ne redirige pas par choix
      alert(translateErrors(res.data.errors, tErrors));
      setIsLoading(false);
      if (res.status === 401) router.push('/login');
      if (res.status === 404) notFound();
      if (res.status === 400) router.push('/400'); 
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
    <LoadMoreButton
        hasMore={hasMore}
        isLoading={isLoading}
        onLoadMore={handleLoadMore}
      />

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

