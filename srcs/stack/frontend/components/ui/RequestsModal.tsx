'use client';
import Modal from '@/components/ui/Modal';
import { useState } from 'react';
import { UserMinus, UserPlus } from 'lucide-react';
import Avatar from './Avatar';
//import { request } from 'http';
import { callApiWithCookie } from '@/utils/functions/callApiWithCookie';

type UserSummary = {
  id: string;
  username: string;
  firstname: string;
  lastname: string;
  avatar: string | null;
}

export type FriendRequest = {
  id: string;
  requester: UserSummary;
  receiver: UserSummary;
  status: string;
  createdAt: Date;
}

/*type CompleteFriendRequest = { FriendRequest
  otherUser: UserSummary;
}*/

type RequestsModalProps = {
  myId: string;
  open: boolean;
  onClose: () => void; // fonction pour fermer modal
  requests: FriendRequest[]; // le tableau qui va contenir toutes les demandes
  onRemoveRequest: (request: FriendRequest) => void; // fonction pour supprimer une demande
};

export default function RequestsModal({ myId, open, onClose, requests, onRemoveRequest }: RequestsModalProps) {
  const handleClose = () => {
    onClose();
  };
  
  const onAcceptRequest = async (request: FriendRequest) => {
    console.log("Demande acceptée!");
    const acceptR = await callApiWithCookie(`/api/friend-requests/${request.id}`, "PATCH", {status:"ACCEPTED"});
    if (acceptR.ok)
      onRemoveRequest(request);
  };

  const onRefuseRequest = async (request: FriendRequest) => {
    console.log("Demande refusée!");
    const refuseR = await callApiWithCookie(`/api/friend-requests/${request.id}`, "DELETE");
    if (refuseR.ok)
      onRemoveRequest(request);
  };

  return (
    <Modal open={open} onClose={handleClose} title="Mes demandes en attente">
      <ul className="mt-4 max-h-80 overflow-y-auto">
        {requests.length > 0 ? (
          requests.map((request:FriendRequest) => (
            <li
              key={request.id}
              className="flex items-center gap-3 rounded-lg px-3 py-2 hover:bg-brand/10"
            >
              <Avatar size="sm" src={request.requester.avatar} alt={request.requester.username}>
                {request.requester.username.charAt(0).toUpperCase()}
              </Avatar>
              <span className="flex-1 truncate font-medium">{request.requester.username}</span>
              <button
                type="button"
                onClick={() => onAcceptRequest(request)}
                aria-label={`Accepter la demande d'ami avec ${request.requester.username}`}
                className="shrink-0 cursor-pointer rounded-full p-2 text-green-600 hover:bg-white"
              >
                <UserPlus size={20} />
              </button>
              <button
                type="button"
                onClick={() => onRefuseRequest(request)}
                aria-label={`Supprimer la demande d'ami avec ${request.requester.username}`}
                className="shrink-0 cursor-pointer rounded-full p-2 text-red-600 hover:bg-white"
              >
                <UserMinus size={20} />
              </button>
            </li>
          ))
        ) : (
          <li className="px-3 py-2 text-sm text-slate-500">Aucun résultat</li>
        )}
      </ul>
    </Modal>
  );
}
