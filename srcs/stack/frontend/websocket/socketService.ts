import { io, Socket } from 'socket.io-client';

/*const backendUrl = process.env.NODE_ENV === 'development' 
  ? 'http://localhost:8000' // ex: 'http://localhost:8000'
  : undefined; // En production, undefined = même origine automatique
*/
// L'instance est créée une seule fois ici
export const socket: Socket = io({
  transports: ['websocket'],
  //autoConnect: false, // Empêche la connexion avant que l'utilisateur soit authentifié
  //withCredentials: true, // Indispensable si ports différents en local pour envoyer le cookie
});

/*  transports: process.env.NODE_ENV === 'development' 
    ? ['polling', 'websocket'] 
    : ['websocket'],
*/