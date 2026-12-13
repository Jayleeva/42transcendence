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

    if (!socket.connected) {
      console.log("Provider monté");
      socket.connect();
    } else {
      setIsConnected(true); // Synchronise si déjà connecté
    }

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