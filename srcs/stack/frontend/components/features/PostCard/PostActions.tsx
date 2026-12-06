'use client';

import { useState } from 'react';
import { Heart, MessageCircle, PawPrint } from 'lucide-react';
import { useTranslations } from 'next-intl';

type PostActionsProps = {
  likes: number;
  commentsCount: number;
  onToggleComments: () => void;
};

export default function PostActions({
  likes,
  commentsCount,
  onToggleComments,
}: PostActionsProps) {
  const t = useTranslations('Components.Features.PostCard.PostActions');
  const [liked, setLiked] = useState(false); // appel API ici ?? 
  const likeCount = likes + (liked ? 1 : 0);

  return (
    <div className="flex items-center gap-6 border-t border-slate-100 px-4 py-3">
      <button
        type="button"
        onClick={() => setLiked((v) => !v)}
        aria-pressed={liked}
        aria-label={liked ? 'Retirer le like' : 'Aimer'}
        className="flex cursor-pointer items-center gap-2 text-sm text-slate-600 hover:text-pink-500"
      >
        <PawPrint
          size={20}
          className={liked ? 'fill-pink-500 text-pink-500' : ''}
        />
        {likeCount}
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