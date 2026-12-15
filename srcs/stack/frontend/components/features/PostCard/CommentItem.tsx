import Avatar from '@/components/ui/Avatar';
import { Trash2 } from 'lucide-react';
import { getImageUrl } from '@/utils/functions/getImageUrl';
import { useLocale } from 'next-intl';

export type CommentItemProps = {
  id: string;
  createdAt: string;
  author: { id: string, username: string, avatar: string };
  content: string;
  isOwner: boolean;
  confirmingDelete: boolean,
  deleting: boolean,
  onDelete?: () => void;
};

export default function CommentItem({ author, createdAt, content, isOwner, confirmingDelete, deleting, onDelete }: CommentItemProps) {
  const locale = useLocale();

  const date = new Date(createdAt).toLocaleDateString(locale, {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Europe/Zurich',
  });

  return (
    <div className="flex items-start gap-3">
      <Avatar size="sm" src={getImageUrl(author.avatar)} alt={author.username}>
        {author.username.charAt(0).toUpperCase()}
      </Avatar>

      <div className="flex min-w-0 items-center gap-2">
      <div className="min-w-0 rounded-2xl bg-slate-100 px-3 py-2">
        <p className="text-sm font-bold">{author.username}</p>
        <p className="break-words text-sm">{content}</p>
        <p className="mt-1 text-xs text-slate-500">{date}</p>
      </div>

        {isOwner && onDelete && (
          <button
            type="button"
            onClick={onDelete}
            disabled={deleting}
            aria-label={confirmingDelete ? 'Supprimer ?' : 'Supprimer le commentaire'}
            className={`shrink-0 cursor-pointer rounded-full p-1 transition-colors ${
              confirmingDelete
                ? 'bg-red-700 font-semibold text-white hover:bg-red-800'
                : 'text-red-600 hover:bg-red-50 hover:text-red-700'
            } disabled:cursor-not-allowed disabled:opacity-50`}
            >
            <Trash2 size={16} />
          </button>
        )}
      </div>
    </div>
  );
}