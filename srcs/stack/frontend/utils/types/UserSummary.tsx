export type UserSummary = {
  id: string;
  username: string;
  firstname?: string;
  lastname?: string;
  birthDate?: string;
  avatar: string | null;
  bio?: string;
  createdAt?: string;
  email?: string;
  isOnline?: boolean;
}