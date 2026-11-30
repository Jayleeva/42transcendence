import Avatar from '@/components/ui/Avatar';

type PostHeaderProps = {
  author: { username: string; avatarUrl?: string | null };
  createdAt: string;
};

export default function PostHeader({ author, createdAt }: PostHeaderProps) {
  const date = new Date(createdAt).toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  return (
    <header className="flex items-center gap-3 p-4">
      <Avatar size="sm" src={author.avatarUrl} alt={author.username}>
        {author.username.charAt(0).toUpperCase()}
      </Avatar>
      <div className="min-w-0 flex-1">
        <p className="truncate font-medium">{author.username}</p>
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

{/* 
    Pour marjo react-i18next : 

    import { useTranslation } from 'react-i18next';

    export default function PostHeader({ author, createdAt }: PostHeaderProps) {
    const { i18n } = useTranslation();

    const date = new Date(createdAt).toLocaleDateString(i18n.language, {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    });
    // ...

*/}