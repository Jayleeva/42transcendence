'use client';

import React, { useRef, useState } from 'react';
import { Bell, X, UserCheck, UserX } from 'lucide-react';

interface Notification {
  id: number;
  text: string;
  time: string;
  isRead?: boolean;
}

interface FriendRequest {
  id: number;
  name: string;
  mutualFriends: number;
}

export default function NotificationsModal() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  
  // État pour gérer l'onglet actif (notif ou amis)
  const [activeTab, setActiveTab] = useState<'notifications' | 'requests'>('notifications');
  
  // Code en dur pour tests 
  const notifications = [
    { id: 1, text: 'Melo a aimé votre photo.', time: 'Il y a 5 min' },
    { id: 2, text: 'Marjo a commenté votre publication.', time: 'Il y a 1 h' },
  ];

  // friend requests en dur pour tests
  const friendRequests = [
    { id: 101, name: 'Marie Martin', mutualFriends: 3 },
    { id: 102, name: 'David Dupont', mutualFriends: 1 },
  ];

//   // TEST Pour no friend et no notif
//   const notifications: Notification[] = [];
//   const friendRequests: FriendRequest[] = [];


  const open = () => dialogRef.current?.showModal();
  const close = () => dialogRef.current?.close();

  const totalCount = notifications.length + friendRequests.length;

  return (
    <>
      {/* Bouton déclencheur + badge sur l icone avec nbr total de notif */}
      <button
        type="button"
        onClick={open}
        aria-label="Ouvrir les notifications"
        className="relative cursor-pointer hover:opacity-70"
      >
        <Bell size={32} />
            {totalCount > 0 && (
                <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-xs font-bold text-white">
                {totalCount}
                </span>
            )}
      </button>

      {/* Fenêtre modale */}
      <dialog
        ref={dialogRef}
        aria-label="Notifications et demandes"
        onClose={close}
        onClick={(e) => {
          if (e.target === e.currentTarget) close();
        }}
        className="mx-auto mt-24 w-[calc(100%-2rem)] max-w-lg rounded-2xl bg-white p-0 text-black shadow-xl backdrop:bg-black/50"
      >
        <div className="flex flex-col">
          {/* En-tête avec bouton fermer */}
          <div className="flex items-center justify-between px-5 pt-4 pb-2">
            <h2 className="text-3xl font-semibold font-display text-brand">Notifications</h2>
            <button
              type="button"
              onClick={close}
              aria-label="Fermer"
              className="rounded-full p-1 text-gray-500 hover:bg-gray-100 hover:text-black"
            >
              <X size={20} />
            </button>
          </div>

          {/* Barre d'onglets */}
          <div className="flex border-b border-gray-200 px-5">

            {/* Tab de notif */}
            <button
              type="button"
              onClick={() => setActiveTab('notifications')}
              className={`cursor-pointer border-b-2 py-3 pr-4 text-sm font-medium transition-colors ${
                activeTab === 'notifications'
                  ? 'border-black text-black'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              <span>Notifications</span>
              {notifications.length > 0 && (
                <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs font-semibold text-gray-800">
                  {notifications.length}
                </span>
              )}
            </button>

            {/* Tab de friedn request */}
            <button
              type="button"
              onClick={() => setActiveTab('requests')}
              className={`flex cursor-pointer items-center gap-2 border-b-2 px-4 py-3 text-sm font-medium transition-colors ${
                activeTab === 'requests'
                  ? 'border-black text-black'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              <span>Demandes en attente</span>
              {friendRequests.length > 0 && (
                <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs font-semibold text-gray-800">
                  {friendRequests.length}
                </span>
              )}
            </button>
          </div>

          {/* Contenu dynamique selon l'onglet */}
          <div className="max-h-96 overflow-y-auto p-5">
            {activeTab === 'notifications' ? (
              <div className="space-y-3">
                {notifications.length === 0 ? (
                  <p className="text-center text-sm text-gray-500">Aucune notification.</p>
                ) : (
                  notifications.map((notif) => (
                    <div key={notif.id} className="rounded-lg bg-gray-50 p-3 text-sm">
                      <p className="text-gray-900">{notif.text}</p>
                      <span className="text-xs text-gray-400">{notif.time}</span>
                    </div>
                  ))
                )}
              </div>
            ) : (
              <div className="space-y-3">
                {friendRequests.length === 0 ? (
                  <p className="text-center text-sm text-gray-500">Aucune demande en attente.</p>
                ) : (
                  friendRequests.map((req) => (
                    <div
                      key={req.id}
                      className="flex items-center justify-between rounded-lg border border-gray-100 p-3"
                    >
                      <div>
                        <p className="font-medium text-gray-900">{req.name}</p>
                        <p className="text-xs text-gray-500">
                          {req.mutualFriends} ami(s) en commun
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          className="flex items-center gap-1 rounded-lg bg-brand px-3 py-1.5 text-xs font-medium text-white hover:bg-brand/80"
                        >
                          <UserCheck size={14} /> Accepter
                        </button>
                        <button
                          type="button"
                          className="flex items-center gap-1 rounded-lg bg-gray-100 px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-200"
                        >
                          <UserX size={14} /> Refuser
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </div>
      </dialog>
    </>
  );
}
