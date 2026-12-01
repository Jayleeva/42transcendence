// a modif later juste pour test nav bar

import { Friend } from '@/components/ui/FriendsModal';
import { FriendRequest } from '@/components/ui/RequestsModal';
import { callApiWithCookie } from '@/utils/functions/callApiWithCookie';
import NotificationsClient from './NotificationsClient';

export default async function TestFriendsPage() {
  const [meRes, requestsRes] = await Promise.all([
    callApiWithCookie('/api/users/me', 'GET'),
    callApiWithCookie('/api/friend-requests', 'GET'),
  ]);
  const myId: string = meRes?.data?.id ?? '';

  const initialRequests: FriendRequest[] = requestsRes?.data?.received
    .filter((req:FriendRequest) => req.status === 'PENDING');

  const allRequests: any[] = [
    ...(requestsRes?.data?.sent ?? []),
    ...(requestsRes?.data?.received ?? []),
  ];
  console.log("allrequests = ", allRequests);

  const initialFriends: Friend[] = allRequests
    .filter((req) => req.status === 'ACCEPTED')
  
  return (
    <NotificationsClient
      myId={myId}
      initialFriends={initialFriends}
      initialRequests={initialRequests}
    />
  );
}