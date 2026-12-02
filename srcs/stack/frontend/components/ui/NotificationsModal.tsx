'use client';
import Modal from '@/components/ui/Modal';
import { Bell } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { UserMinus, UserPlus } from 'lucide-react';
import Avatar from './Avatar';
import { request } from 'http';
import { callApiWithCookie } from '@/utils/functions/callApiWithCookie';
import { Friend } from './FriendsModal';
import { FaBullseye } from 'react-icons/fa';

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


export default function NotificationsModal() {
  const [isOpen, setIsOpen] = useState<boolean>(FaBullseye); 
  const dialogRef = useRef<HTMLDialogElement>(null);
  const open = () => { 
    dialogRef.current?.showModal();
    setIsOpen(true)};
  const close = () => {
    dialogRef.current?.close();
    setIsOpen(false);
  };
  
 // const [openRequests, setOpenRequests] = useState(false);
  const [requests, setRequests] = useState<FriendRequest[]>([]);

  useEffect( () => {
    const getRequests = async () => {
        const requestsRes = await callApiWithCookie('/api/friend-requests', 'GET');
        const initialRequests = requestsRes?.data?.received
        .filter((req:FriendRequest) => req.status === 'PENDING');
        setRequests(initialRequests);
    }; getRequests();
  }, []);

  const onRemoveRequest = (request: FriendRequest) => {
    setRequests((prev) => prev.filter((r) => r.id !== request.id));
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
    <>
      {/* Bouton déclencheur */}
      <button
        type="button"
        onClick={open}
        aria-label="Notifications"
        className="cursor-pointer hover:opacity-70"
      >
        <Bell size={32} />
      </button>
    
      {/* Fenêtre modal pop-up */}
      <dialog
        ref={dialogRef}
        aria-label="Notifications"
        onClose={close}
        onClick={(e) => {
          if (e.target === e.currentTarget) close();
        }}
        className="mx-auto mt-24 w-[calc(100%-2rem)] max-w-lg rounded-2xl bg-white text-black shadow-xl backdrop:bg-black/50"
      >
      </dialog>

    <Modal open={isOpen} onClose={close} title="Mes demandes en attente">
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
    </>
  );
}
