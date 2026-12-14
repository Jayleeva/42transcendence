// 'use client';

// import React, { useEffect, useRef, useState } from 'react';
// import { Bell, X, UserCheck, UserX } from 'lucide-react';
// import { callApiWithCookie } from '@/utils/functions/callApiWithCookie';
// import { useTranslations } from 'next-intl';
// import NotFound from '@/app/not-found';
// import BadRequest from '@/app/bad-request';
// //import { useRouter } from 'next/router';
// import { redirect } from 'next/navigation';
// import { UserSummary } from '@/utils/types/UserSummary';

// interface Notification {
//   id: number;
//   text: string;
//   time: string;
//   isRead?: boolean;
// }



// export type FriendRequest = {
//   id: string;
//   requester: UserSummary;
//   receiver: UserSummary;
//   status: string;
//   createdAt: Date;
// }

// export default function NotificationsModal() {
//   //const router = useRouter();
//   const t = useTranslations('Components.Ui.NotifModal');
//   const dialogRef = useRef<HTMLDialogElement>(null);
//   const open = () => dialogRef.current?.showModal();
//   const close = () => dialogRef.current?.close();

//   // État pour gérer l'onglet actif (notif ou amis)
//   const [activeTab, setActiveTab] = useState<'notifications' | 'requests'>('notifications');

//   // Code en dur pour tests 
//   const notifications = [
//     { id: 1, text: 'Melo a aimé votre photo.', time: 'Il y a 5 min' },
//     { id: 2, text: 'Marjo a commenté votre publication.', time: 'Il y a 1 h' },
//   ];

//   const [requests, setRequests] = useState<FriendRequest[]>([]);
//   const totalCount = notifications.length + (requests?.length ?? 0);

//   useEffect( () => {
//     const getRequests = async () => {
//         const requestsRes = await callApiWithCookie('/api/friend-requests', 'GET');
//         if (!requestsRes.ok) {
//           if (requestsRes.status === 401)
//             redirect('/login');
//         }
//         setRequests(requestsRes?.data?.received);
//     }; getRequests();
//   }, []);

//   const onRemoveRequest = (request: FriendRequest) => {
//     setRequests((prev) => prev.filter((r) => r.id !== request.id));
//   };

//   const acceptRequest = async (request: FriendRequest) => {
//     const acceptR = await callApiWithCookie(`/api/friend-requests/${request.id}`, "PATCH");
//     if (acceptR.ok) {
//       window.dispatchEvent(new CustomEvent('friend-added'));
//       onRemoveRequest(request);
//       alert(t('friendRequestAccepted'));
//     }
//     else {
//       alert(JSON.stringify(acceptR.data.errors));
//       if (acceptR.status === 401)
//           redirect('/login');
//       if (acceptR.status === 404) //, 404, 403, 409)
//         return (NotFound());
//       if (acceptR.status === 400)
//         return (BadRequest()); // remplacer par Bad request
//       // 403 ?
//       //if (refuseR.status === 409)
//       // modifiée ou supprimée entre temps OU n'est pas en attente OU  échec au bout de plusieurs tentatives (conflit de concurrence), j'affiche quoi?
      
//     }
//   };

//   const refuseRequest = async (request: FriendRequest) => {
//     console.log("Demande d'ami refusée!", request.id);
//     const refuseR = await callApiWithCookie(`/api/friend-requests/${request.id}`, "DELETE");
//     if (refuseR.ok) {
//       onRemoveRequest(request);
//       alert(t('friendRequestRefused'));
//     }
//     else {
//       alert(JSON.stringify(refuseR.data.errors));
//       if (refuseR.status === 401)
//           redirect('/login');
//       if (refuseR.status === 404)
//         return (NotFound());
//       if (refuseR.status === 400)
//         return (BadRequest()); // remplacer par Bad request
//       //if 403 ?
//       //if (refuseR.status === 409)
//       // modifiée ou supprimée entre temps OU n'est pas en attente
//     }
//   };

//   return (
//     <>
//       {/* Bouton déclencheur + badge sur l icone avec nbr total de notif */}
//       <button
//         type="button"
//         onClick={open}
//         aria-label={t('openNotifications')}
//         className="relative cursor-pointer hover:opacity-70"
//       >
//         <Bell className="h-6 w-6 sm:h-8 sm:w-8"/>
//             {totalCount > 0 && (
//                 <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-xs font-bold text-white">
//                 {totalCount}
//                 </span>
//             )}
//       </button>

//       {/* Fenêtre modale */}
//       <dialog
//         ref={dialogRef}
//         aria-label={t('notificationsAndRequests')}
//         onClose={close}
//         onClick={(e) => {
//           if (e.target === e.currentTarget) close();
//         }}
//         className="mx-auto mt-24 w-[calc(100%-2rem)] max-w-lg rounded-2xl bg-white p-0 text-black shadow-xl backdrop:bg-black/50"
//       >
//         <div className="flex flex-col">
//           {/* En-tête avec bouton fermer */}
//           <div className="flex items-center justify-between px-5 pt-4 pb-2">
//             <h2 className="text-3xl font-semibold font-display text-brand">{t('notifications')}</h2>
//             <button
//               type="button"
//               onClick={close}
//               aria-label={t('close')}
//               className="rounded-full p-1 text-gray-500 hover:bg-gray-100 hover:text-black"
//             >
//               <X size={20} />
//             </button>
//           </div>

//           {/* Barre d'onglets */}
//           <div className="flex border-b border-gray-200 px-5">

//             {/* Tab de notif */}
//             <button
//               type="button"
//               onClick={() => setActiveTab('notifications')}
//               className={`cursor-pointer border-b-2 py-3 pr-4 text-sm font-medium transition-colors ${
//                 activeTab === 'notifications'
//                   ? 'border-black text-black'
//                   : 'border-transparent text-gray-500 hover:text-gray-700'
//               }`}
//             >
//               <span>{t('notifications')}</span>
//               {notifications.length > 0 && (
//                 <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs font-semibold text-gray-800">
//                   {notifications.length}
//                 </span>
//               )}
//             </button>

//             {/* Tab de friedn request */}
//             <button
//               type="button"
//               onClick={() => setActiveTab('requests')}
//               className={`flex cursor-pointer items-center gap-2 border-b-2 px-4 py-3 text-sm font-medium transition-colors ${
//                 activeTab === 'requests'
//                   ? 'border-black text-black'
//                   : 'border-transparent text-gray-500 hover:text-gray-700'
//               }`}
//             >
//               <span>{t('pendingRequests')}</span>
//               {requests.length > 0 && (
//                 <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs font-semibold text-gray-800">
//                   {requests.length}
//                 </span>
//               )}
//             </button>
//           </div>

//           {/* Contenu dynamique selon l'onglet */}
//           <div className="max-h-96 overflow-y-auto p-5">
//             {activeTab === 'notifications' ? (
//               <div className="space-y-3">
//                 {notifications.length === 0 ? (
//                   <p className="text-center text-sm text-gray-500">{t('noNotifications')}</p>
//                 ) : (
//                   notifications.map((notif) => (
//                     <div key={notif.id} className="rounded-lg bg-gray-50 p-3 text-sm">
//                       <p className="text-gray-900">{notif.text}</p>
//                       <span className="text-xs text-gray-400">{notif.time}</span>
//                     </div>
//                   ))
//                 )}
//               </div>
//             ) : (
//               <div className="space-y-3">
//                 {requests.length === 0 ? (
//                   <p className="text-center text-sm text-gray-500">{t('noPendingRequests')}</p>
//                 ) : (
//                   requests.map((req) => (
//                     <div
//                       key={req.id}
//                       className="flex items-center justify-between rounded-lg border border-gray-100 p-3"
//                     >
//                       <div>
//                         <p className="font-medium text-gray-900">{req.requester.username}</p>
//                       </div>
//                       <div className="flex gap-2">
//                         <button
//                           type="button"
//                           className="flex items-center gap-1 rounded-lg bg-brand px-3 py-1.5 text-xs font-medium text-white hover:bg-brand/80"
//                           onClick={() => acceptRequest(req)}
//                         >
//                           <UserCheck size={14} /> {t('accept')}
//                         </button>
//                         <button
//                           type="button"
//                           className="flex items-center gap-1 rounded-lg bg-gray-100 px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-200"
//                           onClick={() => refuseRequest(req)}
//                         >
//                           <UserX size={14} /> {t('refuse')}
//                         </button>
//                       </div>
//                     </div>
//                   ))
//                 )}
//               </div>
//             )}
//           </div>
//         </div>
//       </dialog>
//     </>
//   );
// }

'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Bell, X, UserCheck, UserX } from 'lucide-react';
import { callApiWithCookie } from '@/utils/functions/callApiWithCookie';
import { useTranslations } from 'next-intl';
import NotFound from '@/app/not-found';
import BadRequest from '@/app/bad-request';
//import { useRouter } from 'next/router';
import { redirect } from 'next/navigation';
import { UserSummary } from '@/utils/types/UserSummary';
import { formatTime } from '@/utils/functions/formatTime';
import Avatar from './Avatar';
import Link from 'next/link';
import { socket } from '@/websocket/socketService';
import { useSocket } from '@/websocket/socketContext';
import { Amiko } from 'next/font/google';

type Redir = {
  url: string;
  targetId: string; 
}

interface Notification {
  id: string;
  actor: UserSummary;
  actorId: string; // pas nécessaire
  commentId?: string; // post commenté
  petPhoto?: string; // en réalité petId
  petPhotoId?: string;  // aimé
  postId?: string; // aimé
  read: boolean;
  type: string; // action
  createdAt: string;
  updatedAt?: string;
  text: string;
  redir: Redir;
}

export type FriendRequest = {
  id: string;
  requester: UserSummary;
  receiver: UserSummary;
  status: string;
  createdAt: string;
}

export default function NotificationsModal(locale: any) {
  //const router = useRouter();
  const t = useTranslations('Components.Ui.NotifModal');
  const { socket } = useSocket();
  const dialogRef = useRef<HTMLDialogElement>(null);

  const markAllAsRead = async () => {
    // Inutile d'appeler l'API s'il n'y a aucune notification non lue
    if (unreadNotifCount === 0) return;

    // 1. Mise à jour optimiste immédiate (le badge rouge disparaît sans attendre le réseau)
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));

    // 2. Appel API en arrière-plan
    const res = await callApiWithCookie('/api/notifications/read-all', 'PATCH');
    if (!res.ok && res.status === 401) {
      redirect('/login');
    }
  };


  const open = () => {
    dialogRef.current?.showModal();
    if (activeTab === 'notifications') {
      markAllAsRead();
    }
  };
  const close = () => dialogRef.current?.close();

  // État pour gérer l'onglet actif (notif ou amis)
  const [activeTab, setActiveTab] = useState<'notifications' | 'requests'>('notifications');
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [requests, setRequests] = useState<FriendRequest[]>([]);
  const unreadNotifCount = notifications.filter((n) => !n.read).length;
  const totalCount = (unreadNotifCount ?? 0) + (requests?.length ?? 0);

 // Formatage d'une notification (REST ou WebSocket)
  const formatNotification = useCallback(
    (notif: any): Notification => {
    let action = " a";
    let url = "/profile-student";
      switch (notif.type) {
        case "POST_LIKE":
          if (notif.postId) url = `/profile-student#post-${notif.postId}`;
          action = t('postLiked');
          break;
        case "COMMENT":
          if (notif.postId) url = `/profile-student#post-${notif.postId}`;
          action = t('comment');
          break;

        case "PET_PHOTO_LIKE":
          if (notif.petPhoto?.petId) url = `/pet/${notif.petPhoto.petId}`;
          action = t('petPhotoLike');
          break;

        case "FRIEND_ACCEPTED":
          if (notif.actorId) url = `/users/${notif.actorId}`;
          action = t('friendRequestAccepted');
          break;
      }
      const targetId = notif.type === 'PET_PHOTO_LIKE' ? notif.petPhotoId : notif.postId;

      return {
        id: notif.id,
        actor: notif.actor,
        actorId: notif.actorId,
        type: notif.type,
        text: `${notif.actor.username}${action}`,
        redir: { url, targetId },
        read: notif.read,
        createdAt: formatTime(notif.createdAt, locale) ?? '',
      };
    },
    [locale]
  );

  // Déduplication par ID et ajout en tête de liste (ordre déjà géré par le backend)
  const mergeNotifications = useCallback(
    (existing: Notification[], incomingRaw: any[]): Notification[] => {
      const existingIds = new Set(existing.map((n) => String(n.id)));

      const newItems = incomingRaw
        .filter((raw) => !existingIds.has(String(raw.id)))
        .map(formatNotification);

      return [...newItems, ...existing];
    },
    [formatNotification]
  );

  // Récupération des notifications via REST
  const fetchNotifications = useCallback(async () => {
    const notifRes = await callApiWithCookie('/api/notifications', 'GET');
    if (!notifRes.ok) {
      if (notifRes.status === 401) redirect('/login');
      return;
    }
    setNotifications((prev) => mergeNotifications(prev, notifRes?.data ?? []));
  }, [mergeNotifications]);

  // Chargement initial
  useEffect(() => {
    const getRequests = async () => {
      const requestsRes = await callApiWithCookie('/api/friend-requests', 'GET');
      if (!requestsRes.ok) {
        if (requestsRes.status === 401) redirect('/login');
        return;
      }
      setRequests(requestsRes?.data?.received ?? []);
    };

    getRequests();
    fetchNotifications();
  }, [fetchNotifications]);

  // Écoute WebSocket en direct + resynchronisation après reconnexion
  useEffect(() => {
    if (!socket) return;

  const handleNewNotification = (notif: any) => {
    const isModalOpenOnNotifs =
      dialogRef.current?.open && activeTab === 'notifications';

    const formattedNotif = isModalOpenOnNotifs ? { ...notif, read: true } : notif;
    setNotifications((prev) => mergeNotifications(prev, [formattedNotif]));

    if (isModalOpenOnNotifs) {
      callApiWithCookie('/api/notifications/read-all', 'PATCH');
    }
  };

    const handleReconnect = () => {
      fetchNotifications();
    };

    socket.on('newNotification', handleNewNotification);
    socket.on('connect', handleReconnect);

    return () => {
      socket.off('newNotification', handleNewNotification);
      socket.off('connect', handleReconnect);
    };
  }, [socket, mergeNotifications, fetchNotifications, activeTab]);

  const onRemoveRequest = (request: FriendRequest) => {
    setRequests((prev) => prev.filter((r) => r.id !== request.id));
  };

  const acceptRequest = async (request: FriendRequest) => {
    const acceptR = await callApiWithCookie(`/api/friend-requests/${request.id}`, 'PATCH');
    if (acceptR.ok) {
      window.dispatchEvent(new CustomEvent('friend-added'));
      onRemoveRequest(request);
      alert(t('friendRequestAccepted'));
    } else {
      alert(JSON.stringify(acceptR.data.errors));
      if (acceptR.status === 401) redirect('/login');
      if (acceptR.status === 404) return NotFound();
      if (acceptR.status === 400) return BadRequest();
    }
  };

  const refuseRequest = async (request: FriendRequest) => {
    console.log("Demande d'ami refusée!", request.id);
    const refuseR = await callApiWithCookie(`/api/friend-requests/${request.id}`, 'DELETE');
    if (refuseR.ok) {
      onRemoveRequest(request);
      alert(t('friendRequestRefused'));
    } else {
      alert(JSON.stringify(refuseR.data.errors));
      if (refuseR.status === 401) redirect('/login');
      if (refuseR.status === 404) return NotFound();
      if (refuseR.status === 400) return BadRequest();
    }
  };

  return (
    <>
      {/* Bouton déclencheur + badge sur l'icône avec nbr total de notif non lues */}
      <button
        type="button"
        onClick={open}
        aria-label={t('openNotifications')}
        className="relative cursor-pointer hover:opacity-70"
      >
        <Bell className="h-6 w-6 sm:h-8 sm:w-8" />
        {totalCount > 0 && (
          <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-xs font-bold text-white">
            {totalCount}
          </span>
        )}
      </button>

      {/* Fenêtre modale */}
      <dialog
        ref={dialogRef}
        aria-label={t('notificationsAndRequests')}
        onClose={close}
        onClick={(e) => {
          if (e.target === e.currentTarget) close();
        }}
        className="mx-auto mt-24 w-[calc(100%-2rem)] max-w-lg rounded-2xl bg-white p-0 text-black shadow-xl backdrop:bg-black/50"
      >
        <div className="flex flex-col">
          {/* En-tête avec bouton fermer */}
          <div className="flex items-center justify-between px-5 pt-4 pb-2">
            <h2 className="font-display text-3xl font-semibold text-brand">{t('notifications')}</h2>
            <button
              type="button"
              onClick={close}
              aria-label={t('close')}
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
              onClick={() => {
                setActiveTab('notifications')
                markAllAsRead();
              }}
              className={`flex cursor-pointer items-center gap-2 border-b-2 py-3 pr-4 text-sm font-medium transition-colors ${
                activeTab === 'notifications'
                  ? 'border-black text-black'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              <span>{t('notifications')}</span>
              {unreadNotifCount > 0 && (
                <span className="rounded-full bg-red-100 px-2 py-0.5 text-xs font-semibold text-red-600">
                  {unreadNotifCount}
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
              <span>{t('pendingRequests')}</span>
              {requests.length > 0 && (
                <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs font-semibold text-gray-800">
                  {requests.length}
                </span>
              )}
            </button>
          </div>

          {/* Contenu dynamique selon l'onglet */}
          <div className="max-h-96 overflow-y-auto p-5">
            {activeTab === 'notifications' ? (
              <div className="space-y-3">
                {notifications && notifications.length > 0 ? (
                  notifications.map((notif) => (
                    <Link 
                    href={notif.redir.url}
                    onClick={close}
                    className="group flex min-w-0 flex-1 items-center gap-3"
                    >
                    <div key={notif.id} className="rounded-lg bg-gray-50 p-3 text-sm">
                      <Avatar size="sm" src={notif.actor.avatar} alt={notif.actor.username}>
                        {notif.actor.username.charAt(0).toUpperCase()}
                      </Avatar>
                      <p className="text-gray-900">{notif.text}</p>
                      <span className="text-xs text-gray-400">{notif.createdAt}</span>
                    </div>
                    </Link>
                  ))
                ) : (
                  <p className="text-center text-sm text-gray-500">{t('noNotifications')}</p>
                )}
              </div>
            ) : (
              <div className="space-y-3">
                {requests && requests.length > 0 ? (
                  requests.map((req) => (
                    <div
                      key={req.id}
                      className="flex items-center justify-between rounded-lg border border-gray-100 p-3"
                    >
                      <div>
                        <p className="font-medium text-gray-900">{req.requester.username}</p>
                      </div>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          className="flex items-center gap-1 rounded-lg bg-brand px-3 py-1.5 text-xs font-medium text-white hover:bg-brand/80"
                          onClick={() => acceptRequest(req)}
                        >
                          <UserCheck size={14} /> {t('accept')}
                        </button>
                        <button
                          type="button"
                          className="flex items-center gap-1 rounded-lg bg-gray-100 px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-200"
                          onClick={() => refuseRequest(req)}
                        >
                          <UserX size={14} /> {t('refuse')}
                        </button>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-center text-sm text-gray-500">{t('noPendingRequests')}</p>
                )}
              </div>
            )}
          </div>
        </div>
      </dialog>
    </>
  );
}