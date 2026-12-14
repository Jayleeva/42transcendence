'use client';

import { useEffect, useState } from 'react';
import ConversationItem, { ConversationItemProps } from '@/components/features/ConversationItem';
import { useSocket } from '@/websocket/socketContext';
import { Preahvihear } from 'next/font/google';
import { readSegmentCacheEntryForNavigation } from 'next/dist/client/components/segment-cache/cache';

interface ConversationListProps {
  initialConversations: ConversationItemProps[];
}

export default function ConversationList({ initialConversations }: ConversationListProps) {
  const { socket } = useSocket();
  const [convList, setConvList] = useState<ConversationItemProps[]>(initialConversations);

  useEffect(() => {
    setConvList((prevList) => {
      const onlineStatusMap = new Map(
        prevList.map((conv) => [conv.other.id, conv.isOnline])
      );
      return initialConversations.map((serverConv) => ({
        ...serverConv,
        isOnline: onlineStatusMap.has(serverConv.other.id)
          ? onlineStatusMap.get(serverConv.other.id)!
          : serverConv.isOnline,
      }));
    });
  }, [initialConversations]);
  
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

    const newMessage = ({
        userId,
        time,   // lastmessage? createdAt?
    }: {
        userId: string;
        time: string; // lastmessage? createdAt?
    }) => {
        setConvList((prev) =>
            prev.map((conv) =>
               conv.other.id === userId ? { ...conv, time } : conv // lastmessage? createdAt?
            )
        );
    };

    socket.on('presenceChanged', handlePresenceChanged);
    socket.on('newMessage', newMessage);
    return () => {
      socket.off('presenceChanged', handlePresenceChanged);
      socket.off('newMessage', newMessage);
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
