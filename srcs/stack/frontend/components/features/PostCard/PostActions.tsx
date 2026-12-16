'use client';

import { useState } from 'react';
import { MessageCircle, PawPrint } from 'lucide-react';
import { callApiWithCookie } from '@/utils/functions/callApiWithCookie';
import { useRouter } from 'next/navigation'; 
import { useTranslations } from 'next-intl';

type PostActionsProps = {
  postId: string;
  likedByMe: boolean;
  likeCount: number;
  commentsCount: number;
  onToggleComments: () => void;
  onToggleLike?: (isLiked: boolean) => void;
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
  const router = useRouter(); 


  const [likeState, setLikeState] = useState({
    liked: likedByMe ?? false,
    count: likeCount ?? 0,
  })

const handleToggleLike = async () => {
    const previousState = { ...likeState }; // 🔧 Sauvegarde propre de l'état avant mise à jour optimiste

    setLikeState({
      liked: !previousState.liked,
      count: previousState.count + (previousState.liked ? -1 : 1),
    });

    const method = previousState.liked ? "DELETE" : "POST";
    const response = await callApiWithCookie(`/api/posts/${postId}/like`, method);

    if (!response.ok) {
      setLikeState(previousState); // 🔧 Restaure l'ancien état en cas d'échec
      if (response.status === 401) {
        router.push('/login'); // 🔧 Remplacé redirect('/login')
        return;
      }
      if (response.status === 404) {
        router.push('/404'); // 🔧 Remplacé return (NotFound())
        return;
      }
      if (response.status === 400) { // 🔧 Ajout du cas 400
        router.push('/400');
        return;
      }
      return;
    }

    onToggleLike?.(!previousState.liked);
  };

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