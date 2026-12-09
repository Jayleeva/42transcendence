import {
  WebSocketGateway,
  WebSocketServer,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Logger } from '@nestjs/common';
import { PresenceService } from './presence.service';
import { PrismaService } from '../prisma/prisma.service';
import { Status } from '../generated/prisma/client';
import type { Request } from 'express';

@WebSocketGateway()
export class RealtimeGateway
  implements OnGatewayConnection, OnGatewayDisconnect
{
  private readonly logger = new Logger(RealtimeGateway.name);
  private readonly sessionChecks = new Map<string, NodeJS.Timeout>();

  constructor(
    private readonly presenceService: PresenceService,
    private readonly prisma: PrismaService,
  ) {}

  // Handle new socket connections.
  async handleConnection(client: Socket): Promise<void> {
    const userId = client.data.userId;

    // Join the user's private room and session-specific room.
    await client.join([`user:${userId}`, `session:${client.data.sessionId}`]);

    // Ensure the socket is still connected.
    if (!client.connected) return;

    this.startSessionCheck(client);

    // Register the socket and detect a presence change.
    const becameOnline = this.presenceService.addSocket(userId, client.id);

    if (becameOnline) {
      this.logger.log(`User online: ${userId}`);
      void this.broadcastPresence(userId, true);
    }

    this.logger.log(`Client connected: ${client.id}`);
  }

  // Handle socket disconnections.
  handleDisconnect(client: Socket): void {
    // Stop the session validity check.
    const timer = this.sessionChecks.get(client.id);

    if (timer) {
      clearInterval(timer);
      this.sessionChecks.delete(client.id);
    }
    const userId = client.data.userId;

    // Remove the socket and detect a presence change.
    const becameOffline = this.presenceService.removeSocket(userId, client.id);

    if (becameOffline) {
      this.logger.log(`User offline: ${userId}`);
      void this.broadcastPresence(userId, false);
    }

    this.logger.log(`Client disconnected: ${client.id}`);
  }

  @WebSocketServer()
  private server: Server;

  // Emit an event to all sockets belonging to a specific user.
  emitToUser(userId: string, event: string, payload: unknown): void {
    this.server.to(`user:${userId}`).emit(event, payload);
  }

  // Broadcast presence changes to accepted friends only.
  private async broadcastPresence(
    userId: string,
    isOnline: boolean,
  ): Promise<void> {
    try {
      // Retrieve accepted friendships in both directions.
      const friendships = await this.prisma.friendship.findMany({
        where: {
          status: Status.ACCEPTED,
          OR: [{ requesterId: userId }, { receiverId: userId }],
        },
        select: {
          requesterId: true,
          receiverId: true,
        },
      });

      // Ignore outdated presence changes.
      if (this.presenceService.isOnline(userId) !== isOnline) return;

      // Send the updated status to each friend.
      for (const friendship of friendships) {
        const friendId =
          friendship.requesterId === userId
            ? friendship.receiverId
            : friendship.requesterId;

        this.emitToUser(friendId, 'presenceChanged', {
          userId,
          isOnline,
        });
      }
    } catch (error) {
      this.logger.error('Failed to broadcast presence change', error);
    }
  }

  // Disconnect all sockets associated with a revoked session.
  disconnectSession(sessionId: string): void {
    this.server.in(`session:${sessionId}`).disconnectSockets(true);
  }

  // Periodically verify that the socket session is still valid.
  private startSessionCheck(client: Socket): void {
    const request = client.request as Request;
    const sessionId = client.data.sessionId;
    const userId = client.data.userId;
    let checking = false;

    const timer = setInterval(() => {
      if (checking || !client.connected) return;

      checking = true;

      request.sessionStore.get(sessionId, (error, session) => {
        checking = false;

        if (!client.connected) return;

        // Disconnect sockets if the session is no longer valid.
        if (error || !session || session.userId !== userId) {
          this.disconnectSession(sessionId);
        }
      });
    }, 30_000);

    this.sessionChecks.set(client.id, timer);
  }
}
