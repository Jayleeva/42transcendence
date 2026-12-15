// Student Card
'use client';

import { useEffect, useState } from 'react';
import Avatar from '@/components/ui/Avatar';
import Link from 'next/dist/client/link';
import { Users, Mail, Clock } from 'lucide-react';
import { notFound, redirect } from 'next/navigation';
import { callApiWithCookie } from '@/utils/functions/callApiWithCookie';
import { FriendRequest } from '../ui/NotifModal';
import FriendsModal from '../ui/FriendsModal';
import { useTranslations } from 'next-intl';
import NotFound from '@/app/not-found';
import BadRequest from '@/app/bad-request';
import { convertSegmentPathToStaticExportFilename } from 'next/dist/shared/lib/segment-cache/segment-value-encoding';
import { UserSummary } from '@/utils/types/UserSummary';
import { translateErrors } from '@/utils/functions/translateErrors';
import { useSocket } from '@/websocket/socketContext';
//import { useRouter } from 'next/router';

export type StudentCardProps = {
  id: string;
  username: string;
  avatarUrl?: string | null;
  bio?: string | null;
  myId: string;
  onRemoveFriend?: (friend: UserSummary) => void; // synchronisation avec le back ? a check
};

//const router = useRouter();

export default function StudentCard({ 
  id, 
  username, 
  avatarUrl, 
  bio,
  myId,
  onRemoveFriend, 
  }: StudentCardProps) {
  const t = useTranslations('Components.Features.StudentCard');
  const tErrors = useTranslations('Errors');
  const [isFriendsOpen, setIsFriendsOpen] = useState(false);
  const { socket } = useSocket();
  const [friendList, setFriendList] = useState<UserSummary[]>([]);
  const [isFriend, setIsFriend] = useState<boolean>(false);
  const [isPending, setIsPending] = useState<boolean>(false);
  const [isReceiver, setIsReceiver] = useState(false); 
  const [requestId, setRequestId] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const isOwner = myId === id ? true : false;

  useEffect(() => {
    const getFriendshipData = async () => {
      // 1. Récupérer la liste d'amis du profil affiché (pour le propriétaire ET les visiteurs)
      const friendsRes = await callApiWithCookie(`/api/users/${id}/friends`, "GET");
      if (!friendsRes.ok) {
        if (friendsRes.status === 401)
          redirect('/login');
        if (friendsRes.status === 404) {
          return (NotFound());
        }
        if (friendsRes.status === 400) {
          return (BadRequest());
        }
      }

      const friends: UserSummary[] = friendsRes?.data ?? [];
      console.log("1. Liste initiale reçue de l'API :", friends);
      setFriendList(friends);

      // 2. Si on visite le profil de quelqu'un d'autre, vérifier notre statut avec lui
      if (!isOwner) {
        const alreadyFriend = friends.some((f) => f.id === myId);
        setIsFriend(alreadyFriend);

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

  useEffect(() => {
    if (!socket) return;

    const handlePresenceChanged = ({
      userId,
      isOnline,
    }: {
      userId: string;
      isOnline: boolean;
    }) => {
      console.log("2. Événement Socket reçu :", { userId, isOnline });
      setFriendList((prevFriends) =>
        prevFriends.map((friend) =>
          friend.id === userId ? { ...friend, isOnline } : friend
        )
      );
    };

    socket.on('presenceChanged', handlePresenceChanged);
    return () => {
      socket.off('presenceChanged', handlePresenceChanged);
    };
  }, [socket]);

  const buttonStyle =
    'inline-flex items-center gap-1.5 w-max rounded-xl px-4 py-1 font-normal text-xs transition-colors bg-brand text-white hover:opacity-90';

  const pendingButtonStyle =
    'inline-flex items-center gap-1.5 w-max rounded-xl px-4 py-1 font-normal text-xs bg-slate-200 text-slate-500 cursor-not-allowed';

  const handleRemove = async (friendToRemove: UserSummary) => {
    setFriendList((prev) => prev.filter((f) => f.id !== friendToRemove.id));
    deleteFriend(friendToRemove.id);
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
      alert(translateErrors(request.data?.errors, tErrors));
      if (request.status === 401)
        redirect('/login');
      if (request.status === 404)
        return (NotFound());
      if (request.status === 400)
        return (BadRequest()); // remplacer par Bad request
      // if 409 : message is already friend
    }
  }

  async function manageRequest(isReceiver:boolean, requestId:string | null) {
    if (!requestId) return;
    if (isReceiver) {
    }
    else {
      const cancel = await callApiWithCookie(`/api/friend-requests/${requestId}`, "DELETE");
      if (cancel.ok) {
        setIsPending(false);
        setRequestId(null);
        alert(t('friendRequestCancelled'));
      }
      else {
        alert(translateErrors(cancel.data?.errors, tErrors));
        if (cancel.status === 401)
          redirect('/login');
        if (cancel.status === 404)
          return (NotFound());
        if (cancel.status === 400)
          return (BadRequest());
        // if 409 demande pas en attente (du coup bouton n'est pas dispo. Nécessaire?)
        // if 403 ?
      }
    }
  }

  async function deleteFriend(id: string) {
    const deleteF = await callApiWithCookie(`/api/friends/${id}`, "DELETE");
    if (deleteF.ok) {
      alert(t('friendRemoved'));
      setIsFriend(false);
      window.dispatchEvent(new CustomEvent('friend-removed'));
    }
    else {
      alert(translateErrors(deleteF.data?.errors, tErrors));
      if (deleteF.status === 401)
        redirect('/login');
      if (deleteF.status === 404)
        return (NotFound());
      if (deleteF.status === 400)
        return (BadRequest()); // remplacer par Bad request
      // if 409 ?
      // if 403 notfriends? (du coup bouton n'est pas dispo. Nécessaire?)
    }
  }

  async function messageFriend(){
    const conv = await callApiWithCookie("/api/conversations/", "POST", {receiverId:id});
    if (!conv.ok) {
      if (conv.status === 401)
        redirect('/login');
      // if 404 : devrait juste en recréer du coup non?
      if (conv.status === 400 )
        return (BadRequest());
      // if 403 notfriends? (du coup bouton n'est pas dispo. Nécessaire?)
      // if 409 : échec au bout de plusieurs tentatives (conflit de concurrence), j'affiche quoi?
    }
    console.log("conv = ", conv.data);
    redirect(`/messages/${conv.data.id}`)
  }

  console.log("Liste mise à jour :", friendList)
  return (
  <>
  <div className="flex flex-col sm:flex-row items-center text-center sm:text-left gap-4 sm:gap-6 w-full max-w-2xl bg-white border-brand border-3 rounded-2xl p-4 sm:p-6 shadow-sm">

    <div className="flex justify-center shrink-0">
    <Avatar src={avatarUrl ?? undefined} alt={username} />
    </div>

  <div className="flex-1 min-w-0 flex flex-col items-center sm:items-start gap-2 w-full">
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
      <div className="mt-2 flex flex-wrap justify-center sm:justify-start items-center gap-2">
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
                <button onClick={messageFriend} className={buttonStyle}>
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
          open={isFriendsOpen}
          owner={username}
          isOwner={isOwner}
          onClose={() => setIsFriendsOpen(false)}
          friends={friendList}
          onRemove={handleRemove}
        />
  </>);
} 

async function getPendingRequest(id: string): Promise<FriendRequest | undefined> {
  const requests = await callApiWithCookie('/api/friend-requests', 'GET');
  console.log("requests = ", requests);
  if (!requests.ok) {
    if (requests.status === 401)
          redirect('/login');
  }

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
