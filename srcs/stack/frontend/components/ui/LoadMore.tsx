'use client';

import { useRouter } from 'next/navigation';
import ChatBubble from '@/components/features/ChatBubble';
import Button from '@/components/ui/Button';
import { callApiWithCookie } from '@/utils/functions/callApiWithCookie';
import { formatTime } from '@/utils/functions/formatTime';
import { useEffect, useRef, useState } from 'react';
import { socket } from '@/websocket/socketService';
import { useSocket } from '@/websocket/socketContext';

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
  const bottomRef = useRef<HTMLDivElement>(null);
  const isPaginationRef = useRef(false);

  // Défilement automatique vers le bas au chargement et à l'arrivée d'un nouveau message
  // (bloqué si l'utilisateur clique sur "Afficher plus" pour ne pas le renvoyer en bas)
  useEffect(() => {
    if (isPaginationRef.current) {
      isPaginationRef.current = false;
      return;
    }
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Écoute des nouveaux messages en direct via WebSocket
  useEffect(() => {
    if (!socket) return;

    const handleNewMessage = (payload: {
      conversationId: string;
      message: Message;
    }) => {
      // On ignore les messages des autres conversations
      if (String(payload.conversationId) !== String(convId)) return;

      setMessages((prev) => {
        // Évite les doublons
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
    isPaginationRef.current = true;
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
            {isLoading ? 'Chargement...' : 'Afficher plus'}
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
      {/* Repère invisible tout en bas pour le scroll automatique */}
      <div ref={bottomRef} />
    </div>
  );
}
