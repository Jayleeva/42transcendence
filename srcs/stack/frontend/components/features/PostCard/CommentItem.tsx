import Avatar from '@/components/ui/Avatar';
import { Trash2 } from 'lucide-react';

type CommentItemProps = {
  username: string;
  avatarUrl?: string | null;
  text: string;
  isOwnComment?: boolean;
  onDelete?: () => void;
};

export default function CommentItem({ username, avatarUrl, text, onDelete, isOwnComment = false, }: CommentItemProps) {
  return (
    <li className="flex items-start gap-3">
      <Avatar size="sm" src={avatarUrl} alt={username}>
        {username.charAt(0).toUpperCase()}
      </Avatar>

      <div className="flex min-w-0 items-center gap-2">
      <div className="min-w-0 rounded-2xl bg-slate-100 px-3 py-2">
        <p className="text-sm font-bold">{username}</p>
        <p className="break-words text-sm">{text}</p>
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