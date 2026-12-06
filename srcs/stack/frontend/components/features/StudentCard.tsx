// Student Card
'use client';

import { useEffect, useState } from 'react';
import Avatar from '@/components/ui/Avatar';
import Link from 'next/dist/client/link';
import { Users, Mail, Clock } from 'lucide-react';
import { redirect } from 'next/navigation';
import { callApiWithCookie } from '@/utils/functions/callApiWithCookie';
import { FriendRequest, UserSummary } from '../ui/NotifModal';
import FriendsModal from '../ui/FriendsModal';
import { useTranslations } from 'next-intl';

type StudentCardProps = {
  id: string;
  username: string;
  photoUrl?: string | null;
  bio?: string | null;
  isOwner: boolean;
  onRemoveFriend?: (friend: UserSummary) => void; // synchronisation avec le back ? a check
};

export default function StudentCard({ 
  id, 
  username, 
  photoUrl, 
  bio, 
  isOwner,
  onRemoveFriend, 
  }: StudentCardProps) {
  const t = useTranslations('Components.Features.StudentCard');
  const [isFriendsOpen, setIsFriendsOpen] = useState(false);
  const [friendList, setFriendList] = useState<UserSummary[]>([]);
  const [isFriend, setIsFriend] = useState<boolean>(false);
  const [isPending, setIsPending] = useState<boolean>(false);
  const [isReceiver, setIsReceiver] = useState(false); 
  const [requestId, setRequestId] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    const getFriendshipData = async () => {
      // 1. Récupérer la liste d'amis du profil affiché (pour le propriétaire ET les visiteurs)
      const friendsRes = await callApiWithCookie(`/api/users/${id}/friends`, "GET");
      const friends: UserSummary[] = friendsRes?.data ?? [];
      setFriendList(friends);

      // 2. Si on visite le profil de quelqu'un d'autre, vérifier notre statut avec lui
      if (!isOwner) {
        const meRes = await callApiWithCookie('/api/users/me', 'GET');
        const myId = meRes?.data?.id;

        // Vérifie si MON id est dans la liste d'amis de ce profil
        const alreadyFriend = friends.some((f) => f.id === myId);
        setIsFriend(alreadyFriend);

        // Vérifie s'il y a une demande en attente
        const req = await getPendingRequest(id);
        if (!req) {
          setIsPending(false);
          setRequestId(null);
        } else {
          setIsPending(true);
          setRequestId(req.id);
          setIsReceiver(req.receiver.id === id);
        }
      }
    }; getFriendshipData();

    // Relance toute la synchronisation quand une demande est acceptée dans la modale
    window.addEventListener('friend-added', getFriendshipData);
    window.addEventListener('friend-removed', getFriendshipData);

    return () => {
      window.removeEventListener('friend-added', getFriendshipData);
      window.removeEventListener('friend-removed', getFriendshipData);
    } 
  }, [isOwner, id, refreshKey]);

  const buttonStyle =
    'inline-flex items-center gap-1.5 w-max rounded-xl px-4 py-1 font-normal text-xs transition-colors bg-brand text-white hover:opacity-90';

  const pendingButtonStyle =
    'inline-flex items-center gap-1.5 w-max rounded-xl px-4 py-1 font-normal text-xs bg-slate-200 text-slate-500 cursor-not-allowed';

  const handleRemove = async (friendToRemove: UserSummary) => {
    setFriendList((prev) => prev.filter((f) => f.id !== friendToRemove.id));
    onRemoveFriend?.(friendToRemove);
  };

  async function newFriendRequest(){
    const request = await callApiWithCookie("/api/friend-requests", "POST", { receiverId: id});
    console.log("request = ", request);
    if (request.ok) {
      setIsPending(true);
      setRequestId(request.data.id);
      alert(t('friendRequestSent'));
    }
    else {
      alert(t('error'));
    }
  }

  async function manageRequest(isReceiver:boolean, requestId:string | null) {
    if (!requestId) return;
    if (isReceiver) {
      // ouvre les notifs
    }
    else {
      const cancel = await callApiWithCookie(`/api/friend-requests/${requestId}`, "DELETE");
      if (cancel.ok) {
        setIsPending(false);
        setRequestId(null);
        alert(t('friendRequestCancelled'));
      }
      else
        alert(t('error'));
    }
  }

  async function deleteFriend(id: string) {
    const deleteF = await callApiWithCookie(`/api/friends/${id}`, "DELETE");
    if (deleteF.ok) {
      alert(t('friendRemoved'));
      setIsFriend(false);
      window.dispatchEvent(new CustomEvent('friend-removed'));
    }
    else
      alert(t('error'));
  }

  async function newMessage(){
    /*const me = await callApiWithCookie("/api/users/me", "GET");
    const myConvs = await callApiWithCookie("/api/conversations/", "GET");
    let path; 
    if ((const oldConv = ) !== null) { // si deja conversation avec cette personne
      path = `/messages/${oldConv.id}`;
    }
    else {
      const data = {id, me.id};
      const newConv = await callApiWithCookie("/api/conversations/", "POST", JSON.stringify(data));
      path = `/messages/${newConv.id}`;
    }
    redirect(path);*/
  }

  return (
  <>
  <div className="flex items-center gap-6 w-full max-w-2xl bg-white border-brand border-3 rounded-2xl p-6 shadow-sm">

    <div className="w-1/4 flex justify-center shrink-0">
    <Avatar src={photoUrl ?? undefined} alt={username} />
    </div>

  <div className="flex-1 min-w-0 flex flex-col gap-2">
    <h2 className="text-xl font-bold text-slate-800">{username}</h2>

      <p className="text-sm font-medium text-slate-500">
              <Users className="inline-block w-4 h-4 text-brand align-text-bottom mr-1" />
              <button
                type="button"
                onClick={() => setIsFriendsOpen(true)}
                className="underline cursor-pointer hover:text-slate-700 transition-colors"
              >
                {t('friendCount', { count: friendList.length })}
              </button>
      </p>

      <p className="text-sm text-slate-600 break-words whitespace-pre-wrap">
        {bio}
      </p>

      {/* Le conditionnel est ici */ }
      <div className="mt-2 flex flex-wrap items-center gap-2">
            {isOwner ? (
              <Link href="/profile-student/settings" className={buttonStyle}>
                {t('editProfile')}
              </Link>
            ) : (
              <>
              {!isFriend && !isPending ? (
                <button onClick={newFriendRequest} className={buttonStyle}>
                  <Users className="w-3.5 h-3.5" />
                  <span>{t('addFriend')}</span>
                </button>
              ) : isPending ? (
                <button 
                  onClick={() => manageRequest(isReceiver, requestId)} className={pendingButtonStyle}>
                  <Clock className="w-3.5 h-3.5" />
                    <span>{t('manageFriendRequest')}</span>
                </button>
              ) : (
                <>
                <button onClick={newMessage} className={buttonStyle}>
                  <Mail className="w-3.5 h-3.5" />
                  <span>{t('sendMessage')}</span>
                </button>
                <button onClick={() => deleteFriend(id)} className={pendingButtonStyle}>
                  <Users className="w-3.5 h-3.5" />
                  <span>{t('removeFriend')}</span>
                </button>
                </>
              )}
              </>
            )}
          </div>
        </div>
      </div>
        <FriendsModal
          open={isOwner ? isFriendsOpen : false}
          onClose={() => setIsFriendsOpen(false)}
          friends={friendList}
          onRemove={handleRemove}
        />
  </>);
} 

async function getPendingRequest(id: string): Promise<FriendRequest | undefined> {
  const requests = await callApiWithCookie('/api/friend-requests', 'GET');
  console.log("requests = ", requests);

  const requestsArray: FriendRequest[] = [
    ...(requests?.data?.sent ?? []),
    ...(requests?.data?.received ?? []),
  ];

  const res = requestsArray.length == 0 ? undefined : (requestsArray.find(
    (request) =>
      (request.receiver?.id === id ||
        request.requester?.id === id))
      );

  return res;
  /*return requestsArray.find(
    (request) =>
      (request.receiver?.id === id ||
        request.requester?.id === id)
  );*/
}

  /* 



  changer les 2 href avec le chemin correct pour les actions
  add friends ? comment on fait ( pour l'instant je renvoie sur les notif pour pas d'erreur 404)
  mais pour les friend changer avec un boutton on click pour appel API ? 
  href={`/friends/add/${id}`}  ??? on a pas de dossier ni page for now 
  
  Envoyer un message : pour l'instant renvoie sur le lien de la messagerie 
  Mais pareil, creer une action qui creer une conv avec le user et renvoie sur cette page ? 
  verif aussi la logique de pouvoir envoyer un mess seulement si on est deja friends
*/
