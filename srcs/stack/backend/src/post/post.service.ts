import {
  BadRequestException,
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { PrismaService } from '../prisma/prisma.service';
import { CreatePostDto } from './dto/create-post.dto';
import { PHOTO_RESIZE, StorageService } from '../storage/storage.service';
import { Prisma, Status, NotificationType } from '../generated/prisma/client';
import { CreateCommentDto } from './dto/create-comment.dto';
import { NotificationService } from '../notification/notification.service';

const PAGE_SIZE = 20;

const commentSelect = {
  id: true,
  content: true,
  createdAt: true,
  author: { select: { id: true, username: true, avatar: true } },
} as const;

function postSelect(userId: string) {
  return {
    id: true,
    content: true,
    createdAt: true,
    author: { select: { id: true, username: true, avatar: true } },
    images: { select: { image: true, width: true, height: true } },
    _count: { select: { likes: true, comments: true } },
    likes: { where: { authorId: userId }, select: { id: true } },
  } as const;
}

function toPost<
  T extends {
    _count: { likes: number; comments: number };
    likes: unknown[];
    images: { image: string; width: number; height: number }[];
  },
>({ _count, likes, images, ...post }: T) {
  return {
    ...post,
    image: images[0]?.image ?? null,
    imageWidth: images[0]?.width ?? null,
    imageHeight: images[0]?.height ?? null,
    likeCount: _count.likes,
    commentCount: _count.comments,
    likedByMe: likes.length > 0,
  };
}

function postEmpty() {
  return new BadRequestException({
    statusCode: 400,
    errors: [{ field: 'content', code: 'POST_EMPTY' }],
  });
}

function postNotFound() {
  return new NotFoundException({
    statusCode: 404,
    errors: [{ field: 'id', code: 'POST_NOT_FOUND' }],
  });
}

function postNotOwner() {
  return new ForbiddenException({
    statusCode: 403,
    errors: [{ field: 'id', code: 'POST_NOT_OWNER' }],
  });
}

function userNotFound() {
  return new NotFoundException({
    statusCode: 404,
    errors: [{ field: 'id', code: 'USER_NOT_FOUND' }],
  });
}

function cursorInvalid() {
  return new BadRequestException({
    statusCode: 400,
    errors: [{ field: 'cursor', code: 'CURSOR_INVALID' }],
  });
}

function commentEmpty() {
  return new BadRequestException({
    statusCode: 400,
    errors: [{ field: 'content', code: 'COMMENT_EMPTY' }],
  });
}

function commentNotFound() {
  return new NotFoundException({
    statusCode: 404,
    errors: [{ field: 'commentId', code: 'COMMENT_NOT_FOUND' }],
  });
}

function commentNotOwner() {
  return new ForbiddenException({
    statusCode: 403,
    errors: [{ field: 'commentId', code: 'COMMENT_NOT_OWNER' }],
  });
}

@Injectable()
export class PostService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly storage: StorageService,
    private readonly notificationService: NotificationService,
  ) {}

  //Create a post with a text, a image or both
  async create(userId: string, dto: CreatePostDto, image?: Buffer) {
    // "" or " " become null, so no text. || does it.
    const content = dto.content?.trim() || null;
    if (!content && !image) {
      throw postEmpty();
    }
    //Post Id generated first so the image folder can use it
    const postId = randomUUID();
    const folder = `users/${userId}/posts/${postId}`;
    const saved = image
      ? await this.storage.saveImageWithSize(
          image,
          folder,
          'image',
          PHOTO_RESIZE,
        )
      : null;

    try {
      const post = await this.prisma.post.create({
        data: {
          id: postId,
          content,
          authorId: userId,
          images: saved
            ? {
                create: {
                  image: saved.url,
                  width: saved.width,
                  height: saved.height,
                },
              }
            : undefined,
        },
        select: postSelect(userId),
      });
      return toPost(post);
    } catch (error) {
    //if insert fail delete the image
      if (saved) {
        await this.storage.removeDir(folder);
      }
      throw error;
    }
  }

  async findOne(userId: string, id: string) {
    const post = await this.prisma.post.findUnique({
      where: { id },
      select: postSelect(userId),
    });
    if (!post) {
      throw postNotFound();
    }
    return toPost(post);
  }

  //Post of one user (like for the profil post)
  async findByAuthor(userId: string, authorId: string, cursor?: string) {
    const author = await this.prisma.user.findUnique({
      where: { id: authorId },
      select: { id: true },
    });
    if (!author) {
      throw userNotFound();
    }
    return this.findPage(userId, { authorId }, cursor);
  }

  //My post and posts of accepted friends
  async findFeed(userId: string, cursor?: string) {
    const friendIds = await this.findFriendIds(userId);
    return this.findPage(
      userId,
      { authorId: { in: [userId, ...friendIds] } },
      cursor,
    );
  }

  //Delete my post and the like/comment on cascade and after the folder
  async remove(userId: string, id: string): Promise<void> {
    await this.assertAuthor(userId, id);

    try {
      await this.prisma.post.delete({ where: { id } });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        //P2025: post already deleted by antother request
        error.code === 'P2025' 
      ) {
        throw postNotFound();
      }
      throw error;
    }
    await this.storage.removeDir(`users/${userId}/posts/${id}`);
  }

  //Like twice keep a single like
  async like(userId: string, id: string) {
    const post = await this.assertPostExists(id);

    const result = await this.prisma.postLike.createMany({
      data: { authorId: userId, postId: id },
      //No errors if already liked
      skipDuplicates: true,
    });

    // Notify the post author only when a new like is created
    if (result.count > 0) {
      await this.notificationService.createNotification(
        post.authorId,
        userId,
        NotificationType.POST_LIKE,
        { postId: id },
      );
    }
    return this.likeState(id, true);
  }

  async unlike(userId: string, id: string) {
    await this.assertPostExists(id);
    await this.prisma.postLike.deleteMany({
      where: { authorId: userId, postId: id },
    });
    return this.likeState(id, false);
  }

  async createComment(userId: string, id: string, dto: CreateCommentDto) {
    const content = dto.content.trim();
    if (!content) {
      throw commentEmpty();
    }
    const post = await this.assertPostExists(id);

    const comment = await this.prisma.comment.create({
      data: { content, authorId: userId, postId: id },
      select: commentSelect,
    });

    // Notify the post author after the comment is created
    await this.notificationService.createNotification(
      post.authorId,
      userId,
      NotificationType.COMMENT,
      { postId: id, commentId: comment.id },
    );

    return comment;
  }

  //Older first, paginated by cursor
  async findComments(id: string, cursor?: string) {
    await this.assertPostExists(id);
    if (cursor) {
      const cursorComment = await this.prisma.comment.findFirst({
        where: { id: cursor, postId: id },
        select: { id: true },
      });
      if (!cursorComment) {
        throw cursorInvalid();
      }
    }
    const comments = await this.prisma.comment.findMany({
      where: { postId: id },
      orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
      //One extra row tell us if there is a next page
      take: PAGE_SIZE + 1,
      cursor: cursor ? { id: cursor } : undefined,
      //skip the cursor itselft bc already sent int the previous page
      skip: cursor ? 1 : 0,
      select: commentSelect,
    });
    // 21 rows received = there is a next page; we send only 20
    const hasMore = comments.length > PAGE_SIZE;
    const page = comments.slice(0, PAGE_SIZE);
    return {
      comments: page,
      nextCursor: hasMore ? page[page.length - 1].id : null,
      hasMore,
    };
  }

  async removeComment(
    userId: string,
    id: string,
    commentId: string,
  ): Promise<void> {
    const comment = await this.prisma.comment.findFirst({
      where: { id: commentId, postId: id },
      select: { authorId: true },
    });
    if (!comment) {
      await this.assertPostExists(id);
      throw commentNotFound();
    }
    if (comment.authorId !== userId) {
      throw commentNotOwner();
    }
    await this.prisma.comment.deleteMany({ where: { id: commentId } });
  }

  private async assertAuthor(userId: string, postId: string) {
    const post = await this.prisma.post.findUnique({
      where: { id: postId },
      select: { authorId: true },
    });
    if (!post) {
      throw postNotFound();
    }
    if (post.authorId !== userId) {
      throw postNotOwner();
    }
  }

  //Shared pagination for feed and profile, newest in first
  private async findPage(
    userId: string,
    where: Prisma.PostWhereInput,
    cursor?: string,
  ) {
    if (cursor) {
      const cursorPost = await this.prisma.post.findFirst({
        where: { ...where, id: cursor },
        select: { id: true },
      });
      if (!cursorPost) {
        throw cursorInvalid();
      }
    }
    const posts = await this.prisma.post.findMany({
      where,
      //id break ties when tow posts have the same createdAt
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      take: PAGE_SIZE + 1,
      cursor: cursor ? { id: cursor } : undefined,
      skip: cursor ? 1 : 0,
      select: postSelect(userId),
    });
    const hasMore = posts.length > PAGE_SIZE;
    const page = posts.slice(0, PAGE_SIZE);
    return {
      posts: page.map((post) => toPost(post)),
      nextCursor: hasMore ? page[page.length - 1].id : null,
      hasMore,
    };
  }

  private async findFriendIds(userId: string) {
    const friendships = await this.prisma.friendship.findMany({
      where: {
        status: Status.ACCEPTED,
        OR: [{ requesterId: userId }, { receiverId: userId }],
      },
      select: { requesterId: true, receiverId: true },
    });
    return friendships.map((friendship) =>
      friendship.requesterId === userId
        ? friendship.receiverId
        : friendship.requesterId,
    );
  }

  private async likeState(postId: string, liked: boolean) {
    const likeCount = await this.prisma.postLike.count({ where: { postId } });
    return { liked, likeCount };
  }

  private async assertPostExists(id: string) {
    const post = await this.prisma.post.findUnique({
      where: { id },
      select: { id: true, authorId: true },
    });
    if (!post) {
      throw postNotFound();
    }
    return post;
  }
}