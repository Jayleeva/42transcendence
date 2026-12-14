'use client';

import { useEffect, useState } from 'react';
import ConversationItem, { ConversationItemProps } from '@/components/features/ConversationItem';
import { useSocket } from '@/websocket/socketContext';

interface ConversationListProps {
  initialConversations: ConversationItemProps[];
}

export default function ConversationList({ initialConversations }: ConversationListProps) {
  const { socket } = useSocket();
  const [convList, setConvList] = useState<ConversationItemProps[]>(initialConversations);

  useEffect(() => {
    setConvList(initialConversations);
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

    socket.on('presenceChanged', handlePresenceChanged);
    return () => {
      socket.off('presenceChanged', handlePresenceChanged);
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
