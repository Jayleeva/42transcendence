// la structure spe pour la nav bar

import Navbar from '@/components/layout/Navbar';
import { SocketProvider } from '@/websocket/socketContext';

export default function MainLayout({ children }: { children: React.ReactNode }) {
  return (
    <SocketProvider>
    <>
      <Navbar />
      {children}
    </>
    </SocketProvider>
  );
}
