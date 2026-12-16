'use client';

import { useEffect, useRef, useState } from 'react';
import ConversationItem, { ConversationItemProps } from '@/components/features/ConversationItem';
import { useSocket } from '@/websocket/socketContext';
import { useParams, useRouter } from 'next/navigation';
import { formatTime } from '@/utils/functions/formatTime';
import SearchBar from '@/components/ui/SearchBar';
import { useTranslations } from 'next-intl';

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

  const t = useTranslations('App.(App).Messages.Layout');
  const [search, setSearch] = useState('');

  const filteredConversations = convList.filter((c) =>
    c.other.username.toLowerCase().includes(search.toLowerCase())
  );

  const convListRef = useRef(convList);
  convListRef.current = convList;

  const storageKey = `last_read_msg_${myId}`;

  const getLastReadMap = (): Record<string, string> => {
    if (typeof window === 'undefined') return {};
    try {
      const raw = localStorage.getItem(storageKey);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  };

  const markMessageAsReadInStorage = (convId: string, messageId: string | null | undefined) => {
    if (typeof window === 'undefined' || !messageId) return;
    try {
      const map = getLastReadMap();
      map[String(convId)] = String(messageId);
      localStorage.setItem(storageKey, JSON.stringify(map));
    } catch (e) {
      return {e};
    }
  };

  useEffect(() => {
    const lastReadMap = getLastReadMap();
    const isFirstVisitOnBrowser = Object.keys(lastReadMap).length === 0;

    setConvList((prevList) => {
      const onlineStatusMap = new Map(
        prevList.map((conv) => [String(conv.other.id), conv.isOnline])
      );

      return initialConversations.map((serverConv) => {
        const convId = String(serverConv.id);
        const isCurrentlyOpen = String(params?.id) === convId;
        const lastMsgId = serverConv.lastMessageId;
        const isFromOther =
          serverConv.lastMessageSenderId &&
          String(serverConv.lastMessageSenderId) !== String(myId);

        // Si la conversation est déjà ouverte à l'écran, on marque son dernier message comme lu
        if (isCurrentlyOpen && lastMsgId) {
          markMessageAsReadInStorage(convId, lastMsgId);
        }

        // Premier chargement sur un navigateur vierge : on initialise l'historique existant comme "lu"
        // pour éviter que toutes les vieilles conversations ne s'affichent en gras d'un coup
        if (isFirstVisitOnBrowser && lastMsgId) {
          markMessageAsReadInStorage(convId, lastMsgId);
        }

        const savedReadMsgId = lastReadMap[convId];

        // Non lu si : pas ouverte, envoyée par l'autre, et l'ID du dernier message diffère de celui mémorisé
        const hasUnread =
          !isCurrentlyOpen &&
          !isFirstVisitOnBrowser &&
          Boolean(isFromOther) &&
          Boolean(lastMsgId) &&
          savedReadMsgId !== lastMsgId;

        return {
          ...serverConv,
          isOnline: onlineStatusMap.has(String(serverConv.other.id))
            ? onlineStatusMap.get(String(serverConv.other.id))!
            : serverConv.isOnline,
          hasUnreadMessages: serverConv.hasUnreadMessages || hasUnread,
        };
      });
    });
  }, [initialConversations, myId]);

  useEffect(() => {
    if (!params?.id) return;
    const activeId = String(params.id);

    const targetConv = convListRef.current.find((c) => String(c.id) === activeId);
    if (targetConv?.lastMessageId) {
      markMessageAsReadInStorage(activeId, targetConv.lastMessageId);
    }

    setConvList((prev) =>
      prev.map((conv) =>
        String(conv.id) === activeId && conv.hasUnreadMessages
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
          String(conv.other.id) === String(userId) ? { ...conv, isOnline } : conv
        )
      );
    };

    const handleNewMessage = ({ conversationId, message }: NewMessagePayload)=> {
        const targetId = String(conversationId);
        const isFromMe = String(message.sender) === String(myId);
        const isCurrentlyOpen = String(params?.id) === targetId;
        const formattedTime = formatTime(message.time, locale);

        if (isFromMe || isCurrentlyOpen) {
          markMessageAsReadInStorage(targetId, message.id);
        }

        const exists = convListRef.current.some((c) => String(c.id) === targetId);
        if (!exists) {
          router.refresh();
          return;
        }

        setConvList((prev) => {
            const targetIndex = prev.findIndex((c) => c.id === conversationId);
            if (targetIndex === -1) {
                return prev;
            }

        const updatedConv: ConversationItemProps = {
          ...prev[targetIndex],
          time: formattedTime,
          lastMessageId: String(message.id),
          lastMessageSenderId: String(message.sender),
          hasUnreadMessages: !isFromMe && !isCurrentlyOpen ? true : prev[targetIndex].hasUnreadMessages,
        };

        // On place la conversation mise à jour tout en haut de la liste
        const remainingConvs = prev.filter((c) => String(c.id) !== targetId);
        return [updatedConv, ...remainingConvs];
        });
    };

    socket.on('presenceChanged', handlePresenceChanged);
    socket.on('newMessage', handleNewMessage);
    return () => {
      socket.off('presenceChanged', handlePresenceChanged);
      socket.off('newMessage', handleNewMessage);
    };
  }, [socket, myId, params?.id, locale, router]);

  return (
    <>
      <SearchBar
        placeholder={t('searchUser')}
        aria-label={t('searchUser')}
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      <nav aria-label="Conversations" className="min-h-0 flex-1 overflow-y-auto rounded-lg bg-slate-100">
        {filteredConversations.map((c) => (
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
    </>
  );
}
