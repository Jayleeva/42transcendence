import { IoAdapter } from '@nestjs/platform-socket.io';
import type { INestApplicationContext } from '@nestjs/common';
import type { Request, RequestHandler } from 'express';
import { Server } from 'socket.io';
import type { ServerOptions } from 'socket.io';

export class SessionIoAdapter extends IoAdapter {
  constructor(
    app: INestApplicationContext,
    private readonly sessionMiddleware: RequestHandler,
  ) {
    super(app);
  }

  // Create a Socket.IO server with shared session middleware.
  override createIOServer(port: number, options?: ServerOptions): Server {
    // Retrieve allowed origins from environment variables.
    const allowedOrigins = (process.env.WS_ALLOWED_ORIGINS ?? '')
      .split(',')
      .map((origin) => origin.trim())
      .filter(Boolean);

    if (allowedOrigins.length === 0) {
      throw new Error('WS_ALLOWED_ORIGINS must be configured');
    }

    const server: Server = super.createIOServer(port, {
      ...options,

      // Only allow WebSocket connections.
      transports: ['websocket'],

      // Validate the origin of incoming connections.
      allowRequest: (request, callback) => {
        const origin = request.headers.origin;
        const isAllowed = !!origin && allowedOrigins.includes(origin);

        callback(null, isAllowed);
      },
    } as ServerOptions);

    // Apply the session middleware to Engine.IO requests.
    server.engine.use(this.sessionMiddleware);

    // Reject unauthenticated socket connections.
    server.use((socket, next) => {
      const request = socket.request as Request;

      if (!request.session?.userId) {
        return next(new Error('NOT_AUTHENTICATED'));
      }

      socket.data.userId = request.session.userId;
      socket.data.sessionId = request.sessionID;

      next();
    });

    return server;
  }
}
