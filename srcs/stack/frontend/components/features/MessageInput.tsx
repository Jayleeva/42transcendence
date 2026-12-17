'use client';

import { callApiWithCookie } from "@/utils/functions/callApiWithCookie";
import { Send } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { translateErrors } from '@/utils/functions/translateErrors';
import { useState, useEffect, useCallback } from 'react';
import { validateMessage } from '@/utils/functions/validateField';
import { useSocket } from '@/websocket/socketContext';

interface MessageInputProps {
  convId: string;
  myId: string | number;
  otherUserId: string | number;
  initialIsFriend: boolean;
}

export default function MessageInput({
  convId,
  myId,
  otherUserId,
  initialIsFriend,
}: MessageInputProps) {
  const t = useTranslations('Components.Features.MessageInput');
  const tErrors = useTranslations('Errors');
  const router = useRouter();
  const { socket } = useSocket();

  const [error, setError] = useState<string | null>(null);
  const [isFriend, setIsFriend] = useState<boolean>(initialIsFriend);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const checkFriendship = useCallback(async () => {
    const friendsRes = await callApiWithCookie(`/api/users/${myId}/friends`, 'GET');
    if (friendsRes.ok) {
      const friendsList = friendsRes.data ?? [];
      const stillFriends = friendsList.some((friend: any) => friend.id === otherUserId);
      setIsFriend(stillFriends);
    }
  }, [myId, otherUserId]);

  useEffect(() => {
    if (!socket) return;

    socket.on('friendRequestChanged', checkFriendship);
    socket.on('connect', checkFriendship);

    return () => {
      socket.off('friendRequestChanged', checkFriendship);
      socket.off('connect', checkFriendship);
    };
  }, [socket, checkFriendship]);

  const isDisabled = !isFriend || isSubmitting || Boolean(error);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!isFriend) return;

    const form = event.currentTarget;
    const formData = new FormData(form);
    const content = String(formData.get('content') ?? '');

    const validationError = validateMessage(content);
    setError(validationError);

    if (validationError || !content.trim()) {
      return;
    }

    setIsSubmitting(true);
    const response = await callApiWithCookie(`/api/conversations/${convId}/messages`, "POST", {
      content: content,
    });
    setIsSubmitting(false);
    
    if (!response.ok) {
      if (response.status === 403) {
        setIsFriend(false);
      }
      // 400 ne redirige pas par choix
      alert(translateErrors(response.data?.errors, tErrors));
      if (response.status === 401) {
        router.push('/login');
      }
      if (response.status === 404) {
        router.push('/404');
      }
      return;
    }

    form.reset();
    setError(null);
  }

  return (
    <form onSubmit={handleSubmit} className="px-4 pb-4 pt-2">
      <label htmlFor="message" className="sr-only">
        {t('yourMessage')}
      </label>

      <div className="flex items-center rounded-full border-2 border-brand bg-white pr-2">
        <input
          id="message"
          name="content"
          type="text"
          disabled={!isFriend}
          placeholder={t('textMessage')}
          autoComplete="off"
          onChange={(e) => setError(validateMessage(e.target.value))}
          className="w-full bg-transparent px-5 py-3 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
        />
        <button
          type="submit"
          disabled={isDisabled}
          aria-label={t('sendButton')}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand text-white transition hover:opacity-80 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Send size={20} />
        </button>
      </div>

      {error && (
        <p className="mt-1 text-sm text-red-500">
          {tErrors(error)}
        </p>
      )}
    </form>
  );
}
