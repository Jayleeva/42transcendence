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

  const getLike = () =>
    likeState ?? { liked: likedByMe ?? false, count: likeCount ?? 0 };

  const handleToggleLike = async () => {

    const { liked, count } = getLike();

    setLikeState({
      liked: !liked,
      count: count + (liked ? -1 : 1),
    });

    const method = liked ? "DELETE" : "POST"; 
    const response = await callApiWithCookie(`/api/posts/${postId}/like`, method);
    if (!response.ok) {
      setLikeState(getLike);
      if (response.status === 401)
        redirect('/login');
      if (response.status === 404) {
        return (NotFound());
      }
      return ;
    }
    onToggleLike?.(!liked);
  };

  getLike();

  return (
    <div className="flex items-center gap-6 border-t border-slate-100 px-4 py-3">
      <button
        type="button"
        onClick={handleToggleLike}
        aria-label={likeState.liked ? t('unlike') : t('like')}
        aria-pressed={likeState.liked}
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