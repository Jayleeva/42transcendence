'use client';

import { useEffect, useState } from 'react';
import { Heart, MessageCircle, PawPrint } from 'lucide-react';
import { callApiWithCookie } from '@/utils/functions/callApiWithCookie';
import { redirect } from 'next/navigation';
import NotFound from '@/app/not-found';
import { useTranslations } from 'next-intl';

type PostActionsProps = {
  postId: string;
  likedByMe: boolean;
  likeCount: number;
  commentsCount: number;
  onToggleComments: () => void;
  onToggleLike?: (isLiked: boolean) => void; // attention back ici aussi 
};

export default function PostActions({
  postId,
  likedByMe,
  likeCount,
  commentsCount,
  onToggleComments,
  onToggleLike,
}: PostActionsProps) {

  const t = useTranslations('Components.Features.PostCard.PostActions');

  const [likeState, setLikeState] = useState({
    liked: likedByMe ?? false,
    count: likeCount ?? 0,
  })

  useEffect(() => {
    setLikeState({
      liked: likedByMe ?? false,
      count: likeCount ?? 0,
    });
  }, [likedByMe, likeCount]);

  const handleToggleLike = async () => {
    const currentState = likeState;
    const incomingLiked = !currentState.liked;
    const incomingCount = currentState.count + (currentState.liked ? -1 : 1);

    setLikeState({
      liked: incomingLiked,
      count: incomingCount,
    });

    const method = currentState.liked ? "DELETE" : "POST"; 
    const response = await callApiWithCookie(`/api/posts/${postId}/like`, method);
    if (!response.ok) {
      setLikeState(currentState);
      if (response.status === 401)
        redirect('/login');
      if (response.status === 404) {
        return (NotFound());
      }
      return ;
    }
    onToggleLike?.(incomingLiked); 
  };

  return (
    <div className="flex items-center gap-6 border-t border-slate-100 px-4 py-3">
      <button
        type="button"
        onClick={handleToggleLike}
        aria-pressed={likeState.liked}
        aria-label={likeState.liked ? t('unlike') : t('like')}
        className="flex cursor-pointer items-center gap-2 text-sm text-slate-600 hover:text-pink-500"
      >
        <PawPrint
          size={20}
          className={likeState.liked ? 'fill-pink-500 text-pink-500' : ''}
        />
        {likeState.count}
      </button>

      <button
        type="button"
        onClick={onToggleComments}
        className="flex cursor-pointer items-center gap-2 text-sm text-slate-600 hover:text-slate-900"
      >
        <MessageCircle size={20} />
        {t('commentCount', { count: commentsCount })}
      </button>
    </div>
  );
}