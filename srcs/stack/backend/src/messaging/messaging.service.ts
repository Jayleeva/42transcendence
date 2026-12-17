import {
  Injectable,
  BadRequestException,
  NotFoundException,
  ForbiddenException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Prisma, Status } from '../generated/prisma/client';
import { RealtimeGateway } from '../realtime/realtime.gateway';
import { PresenceService } from '../realtime/presence.service';

@Injectable()
export class MessagingService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly realtimeGateway: RealtimeGateway,
    private readonly presenceService: PresenceService,
  ) {}

  private async checkConversationAccess(
    userId: string,
    conversationId: string,
  ) {
    // Check if the conversation exists - private helper
    const conversation = await this.prisma.conversation.findUnique({
      where: {
        id: conversationId,
      },
      include: {
        members: true,
      },
    });

    if (!conversation) {
      throw new NotFoundException({
        statusCode: 404,
        errors: [{ code: 'CONVERSATION_NOT_FOUND' }],
      });
    }

    // Check if the user belongs to the conversation
    const isMember = conversation.members.some(
      (member) => member.userId === userId,
    );

    if (!isMember) {
      throw new ForbiddenException({
        statusCode: 403,
        errors: [{ code: 'CONVERSATION_FORBIDDEN' }],
      });
    }

    return conversation;
  }

  private async getFriendIds(userId: string): Promise<Set<string>> {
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

    return new Set(
      friendships.map((friendship) =>
        friendship.requesterId === userId
          ? friendship.receiverId
          : friendship.requesterId,
      ),
    );
  }

  // Format status for the frontend
  private getMemberPresence(
    memberId: string,
    friendIds: Set<string>,
  ): boolean | null {
    return friendIds.has(memberId)
      ? this.presenceService.isOnline(memberId)
      : null;
  }

  async createConversation(userId: string, receiverId: string) {
    // Prevent users from creating conversations with themselves
    if (userId.toLowerCase() === receiverId.toLowerCase()) {
      throw new BadRequestException({
        statusCode: 400,
        errors: [{ field: 'receiverId', code: 'CANNOT_MESSAGE_YOURSELF' }],
      });
    }

    // Check if the receiver exists
    const receiver = await this.prisma.user.findUnique({
      where: { id: receiverId },
      select: { id: true },
    });

    if (!receiver) {
      throw new NotFoundException({
        statusCode: 404,
        errors: [{ field: 'receiverId', code: 'USER_NOT_FOUND' }],
      });
    }

    // Check if both users are friends
    const friendship = await this.prisma.friendship.findFirst({
      where: {
        status: Status.ACCEPTED,
        OR: [
          { requesterId: userId, receiverId },
          { requesterId: receiverId, receiverId: userId },
        ],
      },
      select: { id: true },
    });

    if (!friendship) {
      throw new ForbiddenException({
        statusCode: 403,
        errors: [{ code: 'NOT_FRIENDS' }],
      });
    }

    const maxAttempts = 3;

    for (let attempt = 0; attempt < maxAttempts; attempt++) {
      try {
        return await this.prisma.$transaction(
          async (tx) => {
            // Check if a private conversation already exists
            const existingConversation = await tx.conversation.findFirst({
              where: {
                AND: [
                  {
                    members: {
                      some: { userId },
                    },
                  },
                  {
                    members: {
                      some: { userId: receiverId },
                    },
                  },
                  {
                    members: {
                      every: {
                        userId: { in: [userId, receiverId] },
                      },
                    },
                  },
                ],
              },
            });

            if (existingConversation) {
              return {
                conversation: existingConversation,
                created: false,
              };
            }

            // Create a private conversation with both users
            const conversation = await tx.conversation.create({
              data: {
                members: {
                  create: [{ userId }, { userId: receiverId }],
                },
              },
            });

            return {
              conversation,
              created: true,
            };
          },
          {
            isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
          },
        );
      } catch (error) {
        // Retry the transaction in case of a concurrency conflict
        if (
          error instanceof Prisma.PrismaClientKnownRequestError &&
          error.code === 'P2034'
        ) {
          continue;
        }

        throw error;
      }
    }

    // All transaction attempts failed
    throw new ConflictException({
      statusCode: 409,
      errors: [{ code: 'CONVERSATION_CREATION_CONFLICT' }],
    });
  }

  async getConversations(userId: string) {
    // Retrieve all conversations the user belongs to
    const conversations = await this.prisma.conversation.findMany({
      where: {
        AND: [
          { members: { some: { userId } } },
          { members: { some: { userId: { not: userId } } } },
        ],
      },
      select: {
        id: true,
        createdAt: true,
        updatedAt: true,
        members: {
          select: {
            user: {
              select: {
                id: true,
                username: true,
                avatar: true,
              },
            },
          },
        },
        messages: {
          orderBy: {
            createdAt: 'desc',
          },
          take: 1,
          select: {
            id: true,
            content: true,
            senderId: true,
            createdAt: true,
          },
        },
      },
      orderBy: {
        updatedAt: 'desc',
      },
    });

    // Retrieve accepted friends for presence visibility.
    const friendIds = await this.getFriendIds(userId);

    // Format conversations for the frontend
    return conversations.map((conversation) => {
      const lastMessage = conversation.messages[0];

      return {
        id: conversation.id,
        createdAt: conversation.createdAt,
        updatedAt: conversation.updatedAt,
        members: conversation.members.map((member) => ({
          ...member.user,
          isOnline: this.getMemberPresence(member.user.id, friendIds),
        })),
        lastMessage: lastMessage
          ? {
              id: lastMessage.id,
              content: lastMessage.content,
              sender: lastMessage.senderId,
              time: lastMessage.createdAt,
            }
          : null,
      };
    });
  }

  async getConversation(userId: string, conversationId: string) {
    // Check conversation existence and user permissions
    await this.checkConversationAccess(userId, conversationId);

    // Retrieve conversation details
    const conversation = await this.prisma.conversation.findUniqueOrThrow({
      where: {
        id: conversationId,
      },
      select: {
        id: true,
        createdAt: true,
        updatedAt: true,
        members: {
          select: {
            user: {
              select: {
                id: true,
                username: true,
                avatar: true,
              },
            },
          },
        },
        messages: {
          orderBy: {
            createdAt: 'desc',
          },
          take: 1,
          select: {
            id: true,
            content: true,
            senderId: true,
            createdAt: true,
          },
        },
      },
    });

    // Retrieve accepted friends for presence visibility.
    const friendIds = await this.getFriendIds(userId);

    // Format conversation details for the frontend
    const lastMessage = conversation.messages[0];

    return {
      id: conversation.id,
      createdAt: conversation.createdAt,
      updatedAt: conversation.updatedAt,
      members: conversation.members.map((member) => ({
        ...member.user,
        isOnline: this.getMemberPresence(member.user.id, friendIds),
      })),
      lastMessage: lastMessage
        ? {
            id: lastMessage.id,
            content: lastMessage.content,
            sender: lastMessage.senderId,
            time: lastMessage.createdAt,
          }
        : null,
    };
  }

  async getMessages(userId: string, conversationId: string, cursor?: string) {
    // Check conversation existence and user permissions
    const conversation = await this.checkConversationAccess(
      userId,
      conversationId,
    );

    const pageSize = 50;

    // Check if the cursor belongs to the conversation
    if (cursor) {
      const cursorMessage = await this.prisma.message.findFirst({
        where: {
          id: cursor,
          conversationId,
        },
        select: {
          id: true,
        },
      });

      if (!cursorMessage) {
        throw new BadRequestException({
          statusCode: 400,
          errors: [{ field: 'cursor', code: 'CURSOR_INVALID' }],
        });
      }
    }

    // Retrieve the latest messages using cursor-based pagination
    const messages = await this.prisma.message.findMany({
      where: {
        conversationId,
      },
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      take: pageSize + 1,
      ...(cursor
        ? {
            cursor: { id: cursor },
            skip: 1,
          }
        : {}),
      select: {
        id: true,
        content: true,
        senderId: true,
        createdAt: true,
      },
    });

    // Check if more messages are available
    const hasMore = messages.length > pageSize;

    // Keep only the requested page
    const page = messages.slice(0, pageSize);

    // Determine the cursor for the next page
    const nextCursor = hasMore ? page[page.length - 1].id : null;

    // Format conversation history for the frontend
    return {
      conversationId: conversation.id,
      members: conversation.members.map((member) => member.userId),
      messages: page.reverse().map((message) => ({
        id: message.id,
        content: message.content,
        sender: message.senderId,
        time: message.createdAt,
      })),
      nextCursor,
      hasMore,
    };
  }

  async createMessage(userId: string, conversationId: string, content: string) {
    // Check conversation existence and user permissions
    const conversation = await this.checkConversationAccess(
      userId,
      conversationId,
    );

    // Retrieve the other participant
    const receiver = conversation.members.find(
      (member) => member.userId !== userId,
    );

    // Check if both participants are still friends
    const friendship = receiver
      ? await this.prisma.friendship.findFirst({
          where: {
            status: Status.ACCEPTED,
            OR: [
              {
                requesterId: userId,
                receiverId: receiver.userId,
              },
              {
                requesterId: receiver.userId,
                receiverId: userId,
              },
            ],
          },
          select: {
            id: true,
          },
        })
      : null;

    if (!friendship) {
      throw new ForbiddenException({
        statusCode: 403,
        errors: [{ code: 'NOT_FRIENDS' }],
      });
    }

    // Create the message and update conversation activity atomically
    const message = await this.prisma.$transaction(async (tx) => {
      const message = await tx.message.create({
        data: {
          content,
          senderId: userId,
          conversationId,
        },
      });

      await tx.conversation.update({
        where: {
          id: conversationId,
        },
        data: {
          updatedAt: message.createdAt,
        },
      });

      return message;
    });

    // Format the message for the frontend.
    const formattedMessage = {
      id: message.id,
      content: message.content,
      sender: message.senderId,
      time: message.createdAt,
    };

    // Build the real-time event payload.
    const payload = {
      conversationId,
      message: formattedMessage,
    };

    // Notify all conversation members.
    for (const member of conversation.members) {
      this.realtimeGateway.emitToUser(member.userId, 'newMessage', payload);
    }

    return formattedMessage;
  }
}