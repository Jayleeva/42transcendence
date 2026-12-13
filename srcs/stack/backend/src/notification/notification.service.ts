import { Injectable, NotFoundException, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { RealtimeGateway } from '../realtime/realtime.gateway';
import { NotificationType } from '../generated/prisma/client';

type NotificationTargets = {
  postId?: string;
  petPhotoId?: string;
  commentId?: string;
};

@Injectable()
export class NotificationService {
  private readonly logger = new Logger(NotificationService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly realtimeGateway: RealtimeGateway,
  ) {}

  async createNotification(
    userId: string,
    actorId: string | null,
    type: NotificationType,
    targets: NotificationTargets = {},
  ) {
    // Prevent self-notifications
    if (userId === actorId) {
      return;
    }

    try {
      // Store the notification in the database
      const notification = await this.prisma.notification.create({
        data: {
          userId,
          actorId,
          type,
          postId: targets.postId,
          petPhotoId: targets.petPhotoId,
          commentId: targets.commentId,
        },
        include: {
          actor: {
            select: {
              id: true,
              username: true,
              firstname: true,
              lastname: true,
              avatar: true,
            },
          },
          petPhoto: {
            select: {
              petId: true,
            },
          },
        },
      });

      // Broadcast the notification to the recipient
      this.realtimeGateway.emitToUser(userId, 'newNotification', notification);

      return notification;
    } catch (error) {
      // Do not fail an already completed business action
      this.logger.error('Failed to create or broadcast notification', error);
    }
  }

  async getNotifications(userId: string) {
    return this.prisma.notification.findMany({
      where: {
        userId,
      },
      include: {
        actor: {
          select: {
            id: true,
            username: true,
            firstname: true,
            lastname: true,
            avatar: true,
          },
        },
        petPhoto: {
          select: {
            petId: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async markAsRead(userId: string, notificationId: string) {
    // Mark the notification as read only if it belongs to the user
    const result = await this.prisma.notification.updateMany({
      where: {
        id: notificationId,
        userId,
      },
      data: {
        read: true,
      },
    });

    if (result.count === 0) {
      throw new NotFoundException({
        statusCode: 404,
        errors: [{ code: 'NOTIFICATION_NOT_FOUND' }],
      });
    }
  }

  async markAllAsRead(userId: string) {
    // Mark all unread notifications belonging to the user as read
    await this.prisma.notification.updateMany({
      where: {
        userId,
        read: false,
      },
      data: {
        read: true,
      },
    });
  }
}
