'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { Socket } from 'socket.io-client';
import { socket } from './socketService';


interface SocketContextType {
  socket: Socket;
  isConnected: boolean;
}

const SocketContext = createContext<SocketContextType>({
  socket,
  isConnected: false,
});

export const SocketProvider = ({ children }: { children: React.ReactNode }) => {
  const [isConnected, setIsConnected] = useState(socket.connected);

  useEffect(() => {
    // 1. Démarrer la connexion (le navigateur enverra le cookie de session à ce moment)
    console.log("Provider monté")
    socket.connect();

    // 2. Écouter l'état de la connexion
    const onConnect = () => {
      console.log("✅ Connecté !");
      setIsConnected(true);
    }
    const onDisconnect = () => {
      console.log("✅ Deconnecté !");
      setIsConnected(false);
    } 
    const onConnectError = (err: Error) => {
      console.error("Erreur de connexion Socket.IO :", err.message);
    };

    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);
    socket.on('connect_error', onConnectError);

    // 3. Nettoyage quand le composant est démonté
    return () => {
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
      socket.off('connect_error', onConnectError);
      socket.disconnect();
    };
  }, []);

  return (
    <SocketContext.Provider value={{ socket, isConnected }}>
      {children}
    </SocketContext.Provider>
  );
};

// Hook pratique pour consommer le contexte
export const useSocket = () => useContext(SocketContext);