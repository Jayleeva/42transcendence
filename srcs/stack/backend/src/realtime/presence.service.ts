import { Injectable } from '@nestjs/common';

@Injectable()
export class PresenceService {
  private readonly onlineUsers = new Map<string, Set<string>>();

  // Register a socket and detect if the user becomes online.
  addSocket(userId: string, socketId: string): boolean {
    const sockets = this.onlineUsers.get(userId);

    if (!sockets) {
      this.onlineUsers.set(userId, new Set([socketId]));
      return true;
    }

    sockets.add(socketId);
    return false;
  }

  // Remove a socket and detect if the user becomes offline.
  removeSocket(userId: string, socketId: string): boolean {
    const sockets = this.onlineUsers.get(userId);

    if (!sockets || !sockets.delete(socketId)) return false;

    if (sockets.size === 0) {
      this.onlineUsers.delete(userId);
      return true;
    }

    return false;
  }

  // Check if the user has at least one active socket.
  isOnline(userId: string): boolean {
    return this.onlineUsers.has(userId);
  }
}
