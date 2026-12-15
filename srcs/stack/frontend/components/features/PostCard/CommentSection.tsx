'use client';

import { useEffect, useState } from 'react';
import { Dispatch, SetStateAction } from 'react';
import { Send } from 'lucide-react';
import { callApiWithCookie } from '@/utils/functions/callApiWithCookie';
import NotFound from '@/app/not-found';
import { useRouter } from 'next/navigation';
import BadRequest from '@/app/bad-request';
import CommentItem, { CommentItemProps } from './CommentItem';
import LoadMoreButton from '@/components/ui/LoadMoreButton'; 
import { useTranslations } from 'next-intl';
import { translateErrors } from '@/utils/functions/translateErrors';

export type CommentSectionProps = {
  postId: string;
  myId: string;
  onAdd?: (text: string) => void;
  onCommentCountChange: Dispatch<SetStateAction<number>>;
};

export default function CommentSection({ postId, myId, onAdd, onCommentCountChange }: CommentSectionProps) {
  const t = useTranslations('Components.Features.PostCard.CommentSection');
  const tErrors = useTranslations('Errors');
  const router = useRouter();

  const [text, setText] = useState('');
  const [comments, setComments] = useState<CommentItemProps[]>([]);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Pour utilisation de loading more
  const [cursor, setCursor] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const [errorStatus, setErrorStatus] = useState<number | null>(null);

  useEffect(() => {
    const getComments = async () => {
      const commentsData = await callApiWithCookie(`/api/posts/${postId}/comments`, 'GET');
      if (!commentsData.ok) {
        if (commentsData.status === 401) router.push('/login');
        if (commentsData.status === 404) setErrorStatus(404);
        return;
      }

    /* 
      Pour Cynthia :
      router.push('/login') est plus safe que redirect('/login') car redirect ne fonctionne pas côté client.
      le return NotFound() ne fonctionne pas côté client non plus, donc on ne peut pas les utiliser ici.
      j'ai remplace par seterrorstatus(404) qui affiche notre 404 perso
    */

    /* 
      On supprime ici la boucle while.
      Deplacé dasn le bouton LoadMoreButton    
    */

      const normalized = commentsData.data.comments.map((c: CommentItemProps) => ({
        ...c,
        isOwner: c.isOwner ?? c.author?.id === myId,
      }));

      setComments(normalized);
      setCursor(commentsData.data.nextCursor);
      setHasMore(commentsData.data.hasMore);
    };

    getComments();
  }, [postId, myId, router]);

  /* Juste deplacé ds un use effect separe */
  useEffect(() => {
    if (!confirmDeleteId) return;
    const timer = setTimeout(() => setConfirmDeleteId(null), 3000);
    return () => clearTimeout(timer);
  }, [confirmDeleteId]);

  console.log("comments = ", comments);

  const handleLoadMore = async () => {
    if (!hasMore || isLoading || !cursor) return;

    setIsLoading(true);
    const res = await callApiWithCookie(`/api/posts/${postId}/comments?cursor=${cursor}`, 'GET');

    if (!res.ok) {
      if (res.status === 401) router.push('/login');
      if (res.status === 404 || res.status === 400) setErrorStatus(res.status);
      setIsLoading(false);
      return;
    }

    const normalized = res.data.comments.map((c: CommentItemProps) => ({
      ...c,
      isOwner: c.isOwner ?? c.author?.id === myId,
    }));

    setComments((prev) => [...prev, ...normalized]);
    setCursor(res.data.nextCursor);
    setHasMore(res.data.hasMore);
    setIsLoading(false);
  };

  const handleDeleteClick = async (commentId: string) => {
    if (deletingId) return;

    if (confirmDeleteId !== commentId) {
      setConfirmDeleteId(commentId);
      return;
    }

    setConfirmDeleteId(null);
    setDeletingId(commentId);

    /* 
      Suppression des return NotFound() et return BadRequest() car ne fonctionne pas avec composant on click
      Place a la fin. On utilise error status et les 2 conditions avant le return principal
    */
    const response = await callApiWithCookie(`/api/posts/${postId}/comments/${commentId}`, 'DELETE');
    if (!response.ok) {
      alert(translateErrors(response.data?.errors, tErrors));
      if (response.status === 401) {
        router.push('/login');
      } else if (response.status === 404 || response.status === 400) {
        setErrorStatus(response.status);
      }
      setDeletingId(null);
      return;
    }
    onCommentCountChange((prev) => Math.max(0, prev - 1));
    setComments((prev) => prev.filter((c) => c.id !== commentId));
    setDeletingId(null);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const clean = text.trim();
    if (!clean) return;

    const response = await callApiWithCookie(`/api/posts/${postId}/comments`, 'POST', { content: clean });
    if (!response.ok) {
      alert(translateErrors(response.data?.errors, tErrors));
      if (response.status === 401) {
        router.push('/login');
      } else if (response.status === 404) {
        setErrorStatus(response.status);
      }
      return;
    }

    console.log("response.data = ", response.data);
    const newComment: CommentItemProps = {
      id: response.data.id,
      createdAt: response.data.createdAt,
      author: response.data.author,
      content: response.data.content,
      isOwner: true,
      confirmingDelete: false,
      deleting: false,
    };

    onCommentCountChange((prev) => prev + 1);
    setComments((prev) => [...prev, newComment]);

    onAdd?.(clean);
    setText('');
  };

  if (errorStatus === 404) return <NotFound />;
  if (errorStatus === 400) return <BadRequest />; 

  return (
    <section aria-label="Commentaires" className="border-t border-slate-100 p-4">
      {comments && comments.length > 0 ? (
        <ul className="flex max-h-80 flex-col gap-3 overflow-y-auto">
          {comments.map((c: CommentItemProps) => (
            <li key={c.id}>
              <CommentItem
                id={c.id}
                createdAt={c.createdAt}
                author={c.author}
                content={c.content}
                isOwner={c.isOwner}
                confirmingDelete={confirmDeleteId === c.id}
                deleting={deletingId === c.id}
                onDelete={() => {
                  void handleDeleteClick(c.id);
                }}
              />
            </li>
          ))}

          <LoadMoreButton
            hasMore={hasMore}
            isLoading={isLoading}
            onLoadMore={handleLoadMore}
          />
        </ul>
      ) : (
        <p className="text-sm text-slate-500">{t('noComments')}</p>
      )}

      <form onSubmit={handleSubmit} className="mt-4 flex items-center gap-2">
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={t('writeComment')}
          aria-label="Écrire un commentaire"
          className="flex-1 rounded-full bg-slate-100 px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-slate-200"
        />
        <button
          type="submit"
          aria-label={t('sendComment')}
          disabled={!text.trim()}
          className="cursor-pointer rounded-full p-2 text-white bg-brand hover:bg-brand/80 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Send size={20} />
        </button>
      </form>
    </section>
  );
}
