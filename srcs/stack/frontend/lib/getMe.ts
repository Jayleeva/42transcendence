import 'server-only';
import { cache } from 'react';
import { redirect } from 'next/navigation';
import { callApiWithCookie } from '@/utils/functions/callApiWithCookie';
import { UserSummary } from '@/utils/types/UserSummary';



export const getCurrentUser = cache(async (): Promise<UserSummary| null> => {
  const res = await callApiWithCookie('/api/users/me', 'GET');

  if (!res.ok) {
    if (res.status === 401) return null;
    throw new Error(`Erreur /api/users/me (${res.status})`);
  }

  return res.data;
});

export async function requireCurrentUser(): Promise<UserSummary> {
  const user = await getCurrentUser();
  if (!user) redirect('/login');
  return user;
}
