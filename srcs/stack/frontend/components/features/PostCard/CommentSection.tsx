// Liste de commentaire + chamos de saisi
// avatr small, nom et text du comment
// mettre un bouton delete pour enlever le commentaire si c'est l'utilisateur ?? 

'use client';

import { useState } from 'react';
import { Send } from 'lucide-react';
import CommentItem from './CommentItem';
import { useTranslations } from 'next-intl';

export type Comment = {
  id: string | number;
  username: string;
  avatarUrl?: string | null;
  text: string;
};

type CommentSectionProps = {
  comments: Comment[];
  onAdd?: (text: string) => void;
};

export default function CommentSection({ comments, onAdd }: CommentSectionProps) {
  const t = useTranslations('Components.Features.PostCard.CommentSection');
  const [text, setText] = useState('');

    const handleSubmit = (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    const clean = text.trim();
    if (!clean) return;
    onAdd?.(clean);
    setText('');
  };

  return (
    <section aria-label="Commentaires" className="border-t border-slate-100 p-4">
      {comments.length > 0 ? (
        <ul className="flex max-h-80 flex-col gap-3 overflow-y-auto">
          {comments.map((c) => (
            <CommentItem
              key={c.id}
              username={c.username}
              avatarUrl={c.avatarUrl}
              text={c.text}
              isOwnComment={true}
            //onDelete= mettre something ici (faire une fonction pour delete le com ?)         
            />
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
          aria-label="Envoyer le commentaire"
          disabled={!text.trim()}
          className="cursor-pointer rounded-full p-2 text-white bg-brand hover:bg-brand/80 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Send size={20} />
        </button>
      </form>
    </section>
  );
}