'use client';

import { useEffect, useState } from 'react';
import { UserMinus } from 'lucide-react';
import Link from 'next/link';
import Modal from '@/components/ui/Modal';
import Avatar from '@/components/ui/Avatar';
import SearchBar from '@/components/ui/SearchBar';
import { UserSummary } from '@/utils/types/UserSummary';
import { useTranslations } from 'next-intl';
import { StudentCardProps } from '../features/StudentCard';
import { useSocket } from '@/websocket/socketContext';

// les props pour le composant 
type FriendsModalProps = {
  open: boolean;
  owner: string;
  isOwner: boolean;
  onClose: () => void; // fonction pour fermer modal
  friends: UserSummary[]; // le tableau qui va contenir tous les amis
  onRemove: (friend: UserSummary) => void; // fonction pour retirer un friend
};

export default function FriendsModal({ open, owner, isOwner, onClose, friends, onRemove }: FriendsModalProps) {
  const t = useTranslations('Components.Ui.FriendsModal');
  const { socket, isConnected } = useSocket();
  console.log("is connected = ", isConnected);
  const [query, setQuery] = useState('');
  const [confirmingId, setConfirmingId] = useState<string | number | null>(null); // pour la conf

  
  // on clean d'abord puis on filtre
  const search = query.trim().toLowerCase();
  const filtered = search
    ? friends.filter((f) => f.username.toLowerCase().includes(search))
    : friends;

  // on vide la query avant de fermer 
  const handleClose = () => {
    setQuery('');
    setConfirmingId(null);
    onClose();
  };

  // pour la conf de suppression 
  const handleRemoveClick = (friend: UserSummary) => {
    if (confirmingId === friend.id) {
      onRemove(friend);
      setConfirmingId(null);
    } else {
      setConfirmingId(friend.id);
    }
  };

  return (
    <Modal open={open} onClose={handleClose} title={isOwner ? t('title') : `Amis de ${owner}`}>
      <SearchBar
        value={query}
        onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
          setQuery(e.target.value)
        }
        placeholder={t('searchFriend')}
        aria-label={t('searchFriend')}
      />

      <ul className="mt-4 max-h-80 overflow-y-auto">
        {filtered.length > 0 ? (
          filtered.map((friend) => {
            const isConfirming = confirmingId === friend.id;

            return (
              <li
                key={friend.id}
                // Réinitialise la confirmation si la souris quitte la ligne
                onMouseLeave={() => {
                  if (isConfirming) setConfirmingId(null);
                }}
                className="flex items-center gap-3 rounded-lg px-3 py-2 hover:bg-brand/10"
              >
                <Link 
                    href={`/users/${friend.id}`}
                    onClick={handleClose}
                    className="group flex min-w-0 flex-1 items-center gap-3"
                >
                <div 
                className={`rounded-full transition-shadow ${
                isConnected
                    ? "ring-2 ring-green-500 ring-offset-2"
                    : ""
                }`}
                >
                <Avatar size="sm" src={friend.avatar} alt={friend.username}>
                  {friend.username.charAt(0).toUpperCase()}
                </Avatar>
                </div>

                <span className="flex-1 truncate font-medium group-hover:underline">
                  {friend.username}
                </span>
                </Link>

                {isOwner && (
                <button
                  type="button"
                  onClick={() => handleRemoveClick(friend)}
                  aria-label={
                    isConfirming
                    ? t('confirmRemoveFriend', { username: friend.username })
                    : t('removeFriend', { username: friend.username })
                  }
                  className={`shrink-0 cursor-pointer text-red-600 ${
                    isConfirming
                      ? 'rounded-full bg-red-700 px-3 py-1 text-xs font-semibold text-white'
                      : 'rounded-full p-2 hover:bg-white'
                  }`}
                >
                  {isConfirming ? t('confirmDelete') : <UserMinus size={20} />}
                </button>
                )}
              </li>
            );
          })
        ) : (
          <li className="px-3 py-2 text-sm text-slate-500">{t('noResults')}</li>
        )}
      </ul>
    </Modal>
  );
}