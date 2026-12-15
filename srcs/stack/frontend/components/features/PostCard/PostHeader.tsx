import Avatar from '@/components/ui/Avatar';
import { useLocale } from 'next-intl';
import { getImageUrl } from '@/utils/functions/getImageUrl';
import { Trash2 } from 'lucide-react';
import Link from 'next/link';

type PostHeaderProps = {
  author: { id: string; username: string; avatar?: string | null };
  createdAt: string;
  isOwner?: boolean;
  onDelete?: () => void;
};

export default function PostHeader({ author, createdAt, onDelete, isOwner }: PostHeaderProps) {
  const locale = useLocale();

  const date = new Date(createdAt).toLocaleDateString(locale, {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Europe/Zurich',
  });

  return (
    <header className="flex items-center gap-3 p-4">
      <Avatar size="sm" src={getImageUrl(author.avatar)} alt={author.username}>
        {author.username.charAt(0).toUpperCase()}
      </Avatar>

      <div className="min-w-0 flex-1">
        <Link
          href={`/users/${author.id}`}
          className="block truncate font-bold hover:underline"
        >
          {author.username}
        </Link>
        <p className="text-xs text-slate-500">{date}</p>
      </div>

      {isOwner && (
        <button
          type="button"
          onClick={onDelete}
          aria-label="Supprimer le post"
          className="shrink-0 cursor-pointer rounded-full p-1.5 text-red-600 transition-colors hover:bg-red-50 hover:text-red-700"
        >
          <Trash2 size={16} />
        </button>
      )}
    </header>
  );
}