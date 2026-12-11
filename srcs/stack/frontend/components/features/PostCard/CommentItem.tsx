import Avatar from '@/components/ui/Avatar';
import { callApiWithCookie } from '@/utils/functions/callApiWithCookie';
import { Trash2 } from 'lucide-react';
import { redirect } from 'next/navigation';

export type CommentItemProps = {
  id: string | number;
  createdAt: string;
  author: { id: string, username: string, avatar: string };
  content: string;
  isOwner: boolean;
  onDelete?: () => void;
};

export default async function CommentItem({ author, content, isOwner, onDelete }: CommentItemProps) {
  const meData = await callApiWithCookie("/api/users/me", "GET");
  if (!meData.ok) {
    if (meData.status === 401)
      redirect('/login');
  }
  const isOwnComment = author.id === meData.data.id ? true : false;

  return (
    <li className="flex items-start gap-3">
      <Avatar size="sm" src={author.avatar} alt={author.username}>
        {author.username.charAt(0).toUpperCase()}
      </Avatar>

      <div className="flex min-w-0 items-center gap-2">
      <div className="min-w-0 rounded-2xl bg-slate-100 px-3 py-2">
        <p className="text-sm font-bold">{author.username}</p>
        <p className="break-words text-sm">{content}</p>
      </div>

        {isOwnComment && (
          <button
            type="button"
            onClick={onDelete ?? (() => console.log('Supprimer le commentaire'))}
            aria-label="Supprimer le commentaire"
            className="shrink-0 cursor-pointer p-1 text-red-600 transition-colors hover:text-red-700"
          >
            <Trash2 size={16} />
          </button>
        )}
      </div>
    </li>
  );
}