'use client';
import Modal from '@/components/ui/Modal';
import { useState } from 'react';
import { UserMinus } from 'lucide-react';
import Avatar from './Avatar';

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

type RequestsModalProps = {
  myId: string;
  open: boolean;
  onClose: () => void; // fonction pour fermer modal
  requests: FriendRequest[]; // le tableau qui va contenir toutes les demandes
  onRemove: (request: FriendRequest) => void; // fonction pour retirer une demande
};

export default function RequestsModal({ myId, open, onClose, requests, onRemove }: RequestsModalProps) {
  const handleClose = () => {
    onClose();
  };
  const list = requests.map((request) => ({
    ...request,
    otherUser:
        request.requester?.id === myId
        ? request.receiver
        : request.requester ?? request.receiver,
    }));

  return (
    <Modal open={open} onClose={handleClose} title="Mes demandes en attente">
      <ul className="mt-4 max-h-80 overflow-y-auto">
        {list.length > 0 ? (
          list.map((request) => (
            <li
              key={request.id}
              className="flex items-center gap-3 rounded-lg px-3 py-2 hover:bg-brand/10"
            >
              <Avatar size="sm" src={request.otherUser.avatar} alt={request.otherUser.username}>
                {request.otherUser.username.charAt(0).toUpperCase()}
              </Avatar>
              <span className="flex-1 truncate font-medium">{request.otherUser.username}</span>
              <button
                type="button"
                onClick={() => onRemove(request)}
                aria-label={`Annuler ou refuser la demande d'ami avec ${request.otherUser.username}`}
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
