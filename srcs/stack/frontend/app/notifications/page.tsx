// a modif later juste pour test nav bar

import FriendsModal, { Friend } from '@/components/ui/FriendsModal';
import RequestsModal, { FriendRequest } from '@/components/ui/RequestsModal';
import { callApiWithCookie } from '@/utils/functions/callApiWithCookie';
import NotificationsClient from './NotificationsClient';

// fake data juste poiur le testing 
const MOCK_FRIENDS: Friend[] = [
  { id: 1, username: 'Charlotte', avatarUrl: null },
  { id: 2, username: 'Alice', avatarUrl: null },
  { id: 3, username: 'Bob', avatarUrl: null },
  { id: 4, username: 'Dylan', avatarUrl: null },
  { id: 5, username: 'Emma', avatarUrl: null },
];

export default async function TestFriendsPage() {
  const [meRes, requestsRes] = await Promise.all([
    callApiWithCookie('/api/users/me', 'GET'),
    callApiWithCookie('/api/friend-requests', 'GET'),
  ]);
  const myId: string = meRes?.data?.id ?? '';

  const allRequests: any[] = [
    ...(requestsRes?.data?.sent ?? []),
    ...(requestsRes?.data?.received ?? []),
  ];

  const initialRequests: FriendRequest[] = allRequests.filter(
    (req) => req.status === 'PENDING'
  );

  const initialFriends: Friend[] = allRequests
    .filter((req) => req.status === 'ACCEPTED')
    .map((req) => {
      const otherUser =
        req.requester?.id === myId
          ? req.receiver
          : req.requester;

      return {
        id: otherUser?.id ?? req.id,
        username: otherUser?.username ?? 'Utilisateur',
        avatarUrl: otherUser?.avatar ?? otherUser?.avatarUrl ?? null,
      };
    });
  
  return (
    <NotificationsClient
      myId={myId}
      initialFriends={initialFriends}
      initialRequests={initialRequests}
    />
  );
}
/*  const [open, setOpen] = useState(false);
  const [friends, setFriends] = useState<Friend[]>(MOCK_FRIENDS);

  const handleRemove = (friend: Friend) => {
    setFriends((prev) => prev.filter((f) => f.id !== friend.id));
  };

  const [openRequests, setOpenRequests] = useState(false);
  const [requests, setRequests] = useState<FriendRequest[]>();

  const handleRemoveRequests = (request: FriendRequest) => {
    setFriends((prev) => prev.filter((f) => f.id !== request.id));
  };

  const me = await callApiWithCookie("/api/users/me", "GET");
  const myId = me.data.id;
  const allMyRequests = await callApiWithCookie("/api/friend-requests", "GET");

  useEffect(() => {
    const getNotif = async () => {
  //    const myFriends = me.data.friends;
       
      const myPendingRequests = allMyRequests.data.filter((i:FriendRequest) => i.status === "PENDING");
      const myFriends = allMyRequests.data.filter((i:FriendRequest) => i.status === "ACCEPTED");
      if (myFriends !== undefined) {
        setFriends(myFriends);
      }
      if (myPendingRequests !== undefined) {
        setRequests(myPendingRequests);
      }
    };
    getNotif();
  }, [allMyRequests]);
    
  return (
    <main className="p-8">
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="text-black underline"
      >
        Mes amis
      </button>

      <button
        type="button"
        onClick={() => setOpenRequests(true)}
        className="text-black underline"
      >
        Mes demandes en attente
      </button>

      <FriendsModal
        open={open}
        onClose={() => setOpen(false)}
        friends={friends}
        onRemove={handleRemove}
      />
      <RequestsModal
        myId={myId}
        open={openRequests}
        onClose={() => setOpenRequests(false)}
        requests={requests ?? []}
        onRemove={handleRemoveRequests}
      />
    </main>
  );
}*/

