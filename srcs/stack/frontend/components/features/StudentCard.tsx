// Student Card
'use client';

import { useState } from 'react';
import Avatar from '@/components/ui/Avatar';
import Link from 'next/dist/client/link';
import { Users, Mail } from 'lucide-react';
import FriendsModal, { Friend } from '@/components/ui/FriendsModal';
import { redirect } from 'next/navigation';
import { callApiWithCookie } from '@/utils/functions/callApiWithCookie';


type StudentCardProps = {
  id: string;
  username: string;
  photoUrl?: string | null;
  bio?: string | null;
  nfriends: number | 0; // check si on remplace nfriend par le tableau below
  friends: Friend[];
  isOwner?: boolean;
  onRemoveFriend?: (friend: Friend) => void; // synchronisation avec le back ? a check
};

export default function StudentCard({ 
  id, 
  username, 
  photoUrl, 
  bio, 
  nfriends,
  friends = [],
  isOwner = false,
  onRemoveFriend, 
  }: StudentCardProps) {
  const [isFriendsOpen, setIsFriendsOpen] = useState(false);
  const [friendList, setFriendList] = useState<Friend[]>(friends);
  const isFriend = isAlreadyFriend(isOwner, friends, id);
  const [isPending, setIsPending] = useState(false); // = isAlreadyPending(isOwner, id);
  const buttonStyle =
    'inline-flex items-center gap-1.5 w-max rounded-xl px-4 py-1 font-normal text-xs transition-colors bg-brand text-white hover:opacity-90';
  
  const handleRemove = (friendToRemove: Friend) => {
    setFriendList((prev) => prev.filter((f) => f.id !== friendToRemove.id));
    onRemoveFriend?.(friendToRemove); // Appelle de l'API ?? 
  };

  async function newFriendRequest(){
    const request = await callApiWithCookie("/api/friend-requests", "POST", { receiverId: id});
    console.log("request = ", request);
    if (request.status === 201) {
      alert("Demande d'ami envoyée!");
      setIsPending(true);
    }
    else {
      alert("Erreur");
    }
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

      {/* <p className="text-sm font-medium text-slate-500">👥 {nfriends} amis </p> */}

      <p className="text-sm font-medium text-slate-500">
              <Users className="inline-block w-4 h-4 text-brand align-text-bottom mr-1" />
              <button
                type="button"
                onClick={() => setIsFriendsOpen(true)}
                className="underline cursor-pointer hover:text-slate-700 transition-colors"
              >
                {friendList.length} {friendList.length > 1 ? 'amis' : 'ami'}
              </button>
      </p>

      <p className="text-sm text-slate-600 break-words whitespace-pre-wrap">
        {bio}
      </p>
      
      {/* Le conditionnel est ici */ }
      <div className="mt-2 flex flex-wrap items-center gap-2">
            {isOwner ? (
              <Link href="/profile-student/settings" className={buttonStyle}>
                Modifier le profil
              </Link>
            ) : (
              <>
              {!isFriend && !isPending ? (
                <button onClick={newFriendRequest} className={buttonStyle}>
                  <Users className="w-3.5 h-3.5" />
                  <span>Ajouter en ami</span>
                </button>
              ) : (
                <button onClick={newMessage} className={buttonStyle}>
                  <Mail className="w-3.5 h-3.5" />
                  <span>Envoyer un message</span>
                </button>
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

function isAlreadyFriend(isOwner: boolean, friends: Friend[], id: string | number) {
  function idMatches(friend: Friend) {
    return friend.id === id;
  }
  if (isOwner)
    return false;
  const found = friends.find(idMatches)
  console.log("found = ", found);
  if (found === undefined)
    return false;
  else
    return true;
}
  

/*async function isAlreadyPending(isOwner: boolean, id: string) {
  function idMatches(friend: Friend) {
    return friend.id === id;
  }
  if (isOwner)
    return false;
  const requests = await callApiWithCookie(`/api/friend-requests/${id}`, "GET");
  const found = requests.data.find(idMatches)
  console.log("found = ", found);
  if (found === undefined)
    return false;
  else
    return true;
}*/
  /* 



  changer les 2 href avec le chemin correct pour les actions
  add friends ? comment on fait ( pour l'instant je renvoie sur les notif pour pas d'erreur 404)
  mais pour les friend changer avec un boutton on click pour appel API ? 
  href={`/friends/add/${id}`}  ??? on a pas de dossier ni page for now 
  
  Envoyer un message : pour l'instant renvoie sur le lien de la messagerie 
  Mais pareil, creer une action qui creer une conv avec le user et renvoie sur cette page ? 
  verif aussi la logique de pouvoir envoyer un mess seulement si on est deja friends
*/
