import Avatar from '@/components/ui/Avatar';

type CommentItemProps = {
  username: string;
  avatarUrl?: string | null;
  text: string;
};

export default function CommentItem({ username, avatarUrl, text }: CommentItemProps) {
  return (
    <li className="flex items-start gap-3">
      <Avatar size="sm" src={avatarUrl} alt={username}>
        {username.charAt(0).toUpperCase()}
      </Avatar>
      <div className="min-w-0 rounded-2xl bg-slate-100 px-3 py-2">
        <p className="text-sm font-medium font-bold">{username}</p>
        <p className="break-words text-sm">{text}</p>
      </div>
    </li>
  );
}