// 'use client';

// import { useState } from 'react';
// import FriendsModal, { Friend } from '@/components/ui/FriendsModal';
// import RequestsModal, { FriendRequest } from '@/components/ui/RequestsModal';
// import { redirect } from 'next/dist/server/api-utils';

// type NotificationsClientProps = {
//   myId: string;
//   initialFriends: Friend[];
//   initialRequests: FriendRequest[];
// };

// export default function NotificationsClient({
//   myId,
//   initialFriends,
//   initialRequests,
// }: NotificationsClientProps) {

//   const [open, setOpen] = useState(false);
//   const [friends, setFriends] = useState<Friend[]>(initialFriends);

//   const [openRequests, setOpenRequests] = useState(false);
//   const [requests, setRequests] = useState<FriendRequest[]>(initialRequests);

//   const handleRemove = (friend: Friend) => {
//     setFriends((prev) => prev.filter((f) => f.id !== friend.id));
//   };

//   const handleRemoveRequests = (request: FriendRequest) => {
//     setRequests((prev) => prev.filter((r) => r.id !== request.id));
//   };

//   return (
//     <main className="p-8 flex gap-4">
//       <button
//         type="button"
//         onClick={() => setOpen(true)}
//         className="text-black underline cursor-pointer"
//       >
//         Mes amis ({friends.length})
//       </button>

//       <button
//         type="button"
//         onClick={() => setOpenRequests(true)}
//         className="text-black underline cursor-pointer"
//       >
//         Mes demandes en attente ({requests.length})
//       </button>

//       <FriendsModal
//         open={open}
//         onClose={() => setOpen(false)}
//         friends={friends}
//         onRemove={handleRemove}
//       />
//       <RequestsModal
//         myId={myId}
//         open={openRequests}
//         onClose={() => setOpenRequests(false)}
//         requests={requests}
//         onRemoveRequest={handleRemoveRequests}
//       />
//     </main>
//   );
// }
