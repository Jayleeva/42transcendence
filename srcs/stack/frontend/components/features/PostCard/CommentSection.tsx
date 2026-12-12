// Liste de commentaire + chamos de saisi
// avatr small, nom et text du comment
// mettre un bouton delete pour enlever le commentaire si c'est l'utilisateur ?? 

'use client';

import { useEffect, useState } from 'react';
import { Send } from 'lucide-react';
import { callApiWithCookie } from '@/utils/functions/callApiWithCookie';
import NotFound from '@/app/not-found';
import { redirect } from 'next/navigation';
import CommentItem, { CommentItemProps } from './CommentItem';
import BadRequest from '@/app/bad-request';
import { useTranslations } from 'next-intl';

export type CommentSectionProps = {
  postId: string;
  myId: string;
  isOpen: boolean;
  onAdd?: (text: string) => void;
};

export default function CommentSection({ postId, myId, isOpen, onAdd }: CommentSectionProps) {
  const t = useTranslations('Components.Features.PostCard.CommentSection');
  const [text, setText] = useState('');
  const [comments, setComments] = useState<CommentItemProps[]>([]);

  useEffect(() => {
  const getComments = async () => {
    if (isOpen) {
      const commentsData = await callApiWithCookie(`/api/posts/${postId}/comments`, "GET"); 
      if (!commentsData.ok) {
        if (commentsData.status === 401) {
          redirect('/login');
        }
        if (commentsData.status === 404)
          return (NotFound());
      }
      const normalized = commentsData.data.comments.map((c:CommentItemProps) => ({
      ...c,
      isOwner: c.isOwner ?? c.author?.id === myId,
      }));
      setComments(normalized);
    }
  }; getComments();
  }, [isOpen, postId, myId]);
  console.log("comments = ", comments);

  
  const handleSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    
    const clean = text.trim();
    if (!clean) return;

    const response = await callApiWithCookie(`/api/posts/${postId}/comments`, "POST", {content: clean});
    if (!response.ok) {
        alert(JSON.stringify(response.data.errors));
        if (response.status === 401) {
            redirect('/login');
        }
        if (response.status === 404) {
            return (NotFound());
        }
        if (response.status === 400) {
            return (BadRequest());
        }
        return;
    }

    console.log("response.data = ", response.data);
    const newComment: CommentItemProps = {
        id: response.data.id,
        createdAt: response.data.createdAt,
        author: response.data.author,
        content: response.data.content,
        isOwner: response.data.author.id === myId ? true: false,
    };

    setComments((prev:any) => [...prev, newComment]);
    
    onAdd?.(clean);
    setText('');
  };

  return (
    <section aria-label="Commentaires" className="border-t border-slate-100 p-4">
      {comments && comments.length > 0 ? (
        <ul className="flex max-h-80 flex-col gap-3 overflow-y-auto">
          {comments.map((c: CommentItemProps) => (
            <div key={c.id}>
              <CommentItem
                id={c.id}
                createdAt={c.createdAt}
                author={c.author}
                content={c.content}
                isOwner={c.isOwner}
              //onDelete= mettre something ici (faire une fonction pour delete le com ?)         
              />
            </div>
          ))}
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