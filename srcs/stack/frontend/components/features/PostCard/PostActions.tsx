'use client';

import { useEffect, useState } from 'react';
import { Heart, MessageCircle, PawPrint } from 'lucide-react';
import { callApiWithCookie } from '@/utils/functions/callApiWithCookie';
import { redirect } from 'next/navigation';
import NotFound from '@/app/not-found';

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
  const [liked, setLiked] = useState(likedByMe);
  const likes = likeCount + (liked ? 1 : 0);

  //const handleToggleLike = () => {};
  /*// pour le compteru de like
  const [likeState, setLikeState] = useState<
    Record<string | number, { liked: boolean; count: number }>
  >({});
  // état courant d'un post
  const getLike = () =>
    likeState[postId] ?? { liked: likedByMe ?? false, count: likeCount ?? 0 };

  const handleToggleLike = async () => {
    const { liked, count } = getLike();

    setLikeState((prev) => ({
      ...prev,
      [postId]: { liked: !liked, count: count + (liked ? -1 : 1) },
    }));

    const method = liked ? "DELETE" : "POST"; 
    const response = await callApiWithCookie(`/api/posts/${postId}/like`, method);
    if (!response.ok) {
      if (response.status === 401)
        redirect('/login');
      if (response.status === 404) {
        return (NotFound());
      }
    }
    onToggleLike?.(!liked); 
  };*/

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
        {likes}
      </button>

      <button
        type="button"
        onClick={onToggleComments}
        className="flex cursor-pointer items-center gap-2 text-sm text-slate-600 hover:text-slate-900"
      >
        <MessageCircle size={20} />
        {commentsCount} {commentsCount > 1 ? 'commentaires' : 'commentaire'}
      </button>
    </div>
  );
}
//{() => handleToggleLike()}