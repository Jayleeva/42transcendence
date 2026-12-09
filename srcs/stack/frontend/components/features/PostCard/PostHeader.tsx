import Avatar from '@/components/ui/Avatar';
import { callApiWithCookie } from '@/utils/functions/callApiWithCookie';
import { useLocale } from 'next-intl';

type PostHeaderProps = {
  author: { username: string; avatarUrl?: string | null };
  createdAt: string;
};

export default async function PostHeader({ author, createdAt }: PostHeaderProps) {
  const locale = useLocale();

  const date = new Date(createdAt).toLocaleDateString(locale, {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  //const meData = await callApiWithCookie("/api/users/me", "GET");


  return (
    <header className="flex items-center gap-3 p-4">
      <Avatar size="sm" src={author.avatarUrl} alt={author.username}>
        {author.username.charAt(0).toUpperCase()}
      </Avatar>
      <div className="min-w-0 flex-1">
        <p className="truncate font-bold">{author.username}</p>
        <p className="text-xs text-slate-500">{date}</p>
      </div>
    </header>
  );
}

{/* 
    Attention pour le multilingue :
    Rajouter dans les headerProp un param locale: string;
    c'est la ou on va mettre fr-FR ou en-US     
    chercher plus en detail ?? 
*/}