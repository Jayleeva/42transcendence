'use client';

import { useEffect, useState } from 'react';
import ConversationItem, { ConversationItemProps } from '@/components/features/ConversationItem';
import { useSocket } from '@/websocket/socketContext';
import { getTranslations, getLocale } from 'next-intl/server';
import { useParams, useRouter } from 'next/navigation';
import { Preahvihear } from 'next/font/google';
import { readSegmentCacheEntryForNavigation } from 'next/dist/client/components/segment-cache/cache';
import { MdPlayDisabled } from 'react-icons/md';
import { formatTime } from '@/utils/functions/formatTime';

interface ConversationListProps {
  initialConversations: ConversationItemProps[];
  myId: string;
  locale: string;
}

interface NewMessagePayload {
  conversationId: string;
  message: {
    id: string;
    content: string;
    sender: string;
    time: string;
  };
}

export default function ConversationList({ initialConversations, myId, locale }: ConversationListProps) {
  const router = useRouter();
  const params = useParams<{ id?: string }>();
  const { socket } = useSocket();
  const [convList, setConvList] = useState<ConversationItemProps[]>(initialConversations);

  // 1. Fusion intelligente des données serveur (sans écraser isOnline)
  useEffect(() => {
    setConvList(initialConversations);
  }, [initialConversations]);

  // 2. Effacer le badge "non lu" quand on ouvre la conversation active
  useEffect(() => {
    if (!params?.id) return;
    setConvList((prev) =>
      prev.map((conv) =>
        conv.id === params.id && conv.hasUnreadMessages
          ? { ...conv, hasUnreadMessages: false }
          : conv
      )
    );
  }, [params?.id]);

  useEffect(() => {
    if (!socket) return;

    const handlePresenceChanged = ({
      userId,
      isOnline,
    }: {
      userId: string;
      isOnline: boolean;
    }) => {
      setConvList((prev) =>
        prev.map((conv) =>
          conv.other.id === userId ? { ...conv, isOnline } : conv
        )
      );
    };

    const handleNewMessage =  (payload: NewMessagePayload) => {
        console.log("📩 Événement newMessage reçu :", payload);

        const exists = convList.some((c) => String(c.id) === String(payload.conversationId));
        if (!exists) {
            router.refresh();
            return;
        }
        const isFromMe = payload.message.sender === myId;
        const isCurrentlyOpen = params?.id === payload.conversationId;
        const formattedTime = formatTime(payload.message.time, locale);
        setConvList((prev) => {
            const targetIndex = prev.findIndex((c) => c.id === payload.conversationId);
            if (targetIndex === -1) {
                return prev;
            }
        
        const updatedConv: ConversationItemProps = {
          ...prev[targetIndex],
          time: formattedTime,
          hasUnreadMessages: !isFromMe && !isCurrentlyOpen ? true : prev[targetIndex].hasUnreadMessages,
        };

        // On place la conversation mise à jour tout en haut de la liste
        const remainingConvs = prev.filter((c) => c.id !== payload.conversationId);
        return [updatedConv, ...remainingConvs];
        });
    };

    socket.on('presenceChanged', handlePresenceChanged);
    socket.on('newMessage', handleNewMessage);
    return () => {
      socket.off('presenceChanged', handlePresenceChanged);
      socket.off('newMessage', handleNewMessage);
    };
  }, [socket]);

  return (
    <nav aria-label="Conversations" className="min-h-0 flex-1 overflow-y-auto rounded-lg bg-slate-100">
      {convList.map((c) => (
        <ConversationItem
          key={c.id}
          id={c.id}
          other={c.other}
          time={c.time}
          isOnline={c.isOnline}
          hasUnreadMessages={c.hasUnreadMessages}
        />
      ))}
    </nav>
  );
}
