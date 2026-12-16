'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Bell, X, UserCheck, UserX } from 'lucide-react';
import { callApiWithCookie } from '@/utils/functions/callApiWithCookie';
import { useTranslations, useLocale } from 'next-intl';
import { useRouter } from 'next/navigation';
import { UserSummary } from '@/utils/types/UserSummary';
import { translateErrors } from '@/utils/functions/translateErrors';
import { formatTime } from '@/utils/functions/formatTime';
import Avatar from './Avatar';
import Link from 'next/link';
import { socket } from '@/websocket/socketService';
import { useSocket } from '@/websocket/socketContext';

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
  redir: Redir;
}


export type FriendRequest = {
  id: string;
  requester: UserSummary;
  receiver: UserSummary;
  status: string;
  createdAt: string;
}


export default function NotificationsModal() {
  const locale = useLocale();
  const router = useRouter();
  const t = useTranslations('Components.Ui.NotifModal');
  const tErrors = useTranslations('Errors');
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
      close();
      router.push('/login');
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
      let url = "/profile-student";
      switch (notif.type) {
        case "POST_LIKE":
          if (notif.postId) url = `/profile-student#post-${notif.postId}`;
          break;
        case "COMMENT":
          if (notif.postId) url = `/profile-student#post-${notif.postId}`;
          break;

        case "PET_PHOTO_LIKE":
          if (notif.petPhoto?.petId) url = `/pet/${notif.petPhoto.petId}`;
          break;

        case "FRIEND_ACCEPTED":
          if (notif.actorId) url = `/users/${notif.actorId}`;
          break;
      }
      const targetId = notif.type === 'PET_PHOTO_LIKE' ? notif.petPhotoId : notif.postId;

      return {
        id: notif.id,
        actor: notif.actor,
        actorId: notif.actorId,
        type: notif.type,
        redir: { url, targetId },
        read: notif.read,
        createdAt: notif.createdAt,
      };
    },
    []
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

  // Déduplication par ID et ajout en tête de liste pour les demandes d'amis
  const mergeRequests = useCallback(
    (existing: FriendRequest[], incomingRaw: FriendRequest[]): FriendRequest[] => {
      const existingIds = new Set(existing.map((r) => String(r.id)));

      const newItems = incomingRaw.filter((raw) => !existingIds.has(String(raw.id)));

      return [...newItems, ...existing];
    },
    []
  );

  // Récupération des notifications via REST
  const fetchNotifications = useCallback(async () => {
    const notifRes = await callApiWithCookie('/api/notifications', 'GET');
    if (!notifRes.ok) {
      if (notifRes.status === 401) {
        close();
        router.push('/login');
      }
      return;
    }
    setNotifications((prev) => mergeNotifications(prev, notifRes?.data ?? []));
  }, [mergeNotifications]);

  // Récupération des demandes d'amis via REST (remplace la liste complète pour gérer créations, refus et annulations)
  const fetchRequests = useCallback(async () => {
    const requestsRes = await callApiWithCookie('/api/friend-requests', 'GET');
    if (!requestsRes.ok) {
      if (requestsRes.status === 401) router.push('/login');
      return;
    }
    setRequests(requestsRes?.data?.received ?? []);
  }, []);


  // Chargement initial
  useEffect(() => {
    fetchRequests();
    fetchNotifications();
  }, [fetchRequests, fetchNotifications]);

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

    const handleFriendRequestChanged = () => {
      // 1. Actualise la liste des demandes reçues (création, refus, annulation, acceptation)
      fetchRequests();
      // 2. Préviens le reste de l'app (ex: liste d'amis) qu'un changement a eu lieu
      window.dispatchEvent(new CustomEvent('friend-added'));
    };

    const handleReconnect = () => {
      fetchNotifications();
      fetchRequests();
    };

    socket.on('newNotification', handleNewNotification);
    socket.on('friendRequestChanged', handleFriendRequestChanged);
    socket.on('connect', handleReconnect);

    return () => {
      socket.off('newNotification', handleNewNotification);
      socket.off('friendRequestChanged', handleFriendRequestChanged);
      socket.off('connect', handleReconnect);
    };
  }, [socket, mergeNotifications, fetchNotifications, fetchRequests, activeTab]);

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
      alert(translateErrors(acceptR.data?.errors, tErrors));
      if (acceptR.status === 401) {
        close();
        router.push('/login');
        return;
      }
      if (acceptR.status === 404) {
        close();
        router.push('/404');
        return;
      }
      if (acceptR.status === 400) {
        close();
        router.push('/400');
        return;
      }
    }
  };

  const refuseRequest = async (request: FriendRequest) => {
    console.log("Demande d'ami refusée!", request.id);
    const refuseR = await callApiWithCookie(`/api/friend-requests/${request.id}`, 'DELETE');
    if (refuseR.ok) {
      onRemoveRequest(request);
      alert(t('friendRequestRefused'));
    } else {
      alert(translateErrors(refuseR.data?.errors, tErrors));
      if (refuseR.status === 401) {
        close();
        router.push('/login');
        return;
      }
      if (refuseR.status === 404) {
        close();
        router.push('/404');
        return;
      }
      if (refuseR.status === 400) {
        close();
        router.push('/400');
        return;
      }
    }
  };

  const getNotificationText = (notif: Notification) => {
    const username = notif.actor.username;

    switch (notif.type) {
      case "POST_LIKE":
        return t('postLiked', { username });
      case "COMMENT":
        return t('comment', { username });
      case "PET_PHOTO_LIKE":
        return t('petPhotoLike', { username });
      case "FRIEND_ACCEPTED":
        return t('friendAcceptedNotification', { username });
      default:
        return username;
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
                    key={notif.id}
                    href={notif.redir.url}
                    onClick={close}
                    className="group flex w-full items-center gap-3 rounded-lg bg-gray-50 p-3 text-sm transition hover:bg-gray-100"
                    >
                    <Avatar size="sm" src={notif.actor.avatar} alt={notif.actor.username}>
                      {notif.actor.username.charAt(0).toUpperCase()}
                    </Avatar>

                      <div className="flex min-w-0 flex-1 flex-col">
                      <p className="text-gray-900">{getNotificationText(notif)}</p>
                      <span className="mt-0.5 text-xs text-gray-400">{formatTime(notif.createdAt, locale)}</span>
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
                      <Link
                        href={`/users/${req.requester.id}`}
                        onClick={close}
                        className="font-medium text-gray-900 hover:underline"
                      >
                        {req.requester.username}
                      </Link>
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