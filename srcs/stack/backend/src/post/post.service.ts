import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { PrismaService } from '../prisma/prisma.service';
import { CreatePostDto } from './dto/create-post.dto';
import { PHOTO_RESIZE, StorageService } from '../storage/storage.service';

function postSelect(userId: string) {
  return {
    id: true,
    content: true,
    createdAt: true,
    author: { select: { id: true, username: true, avatar: true } },
    images: { select: { id: true, image: true } },
    _count: { select: { likes: true, comments: true } },
    likes: { where: { authorId: userId }, select: { id: true } },
  } as const;
}

function toPost<
  T extends { _count: { likes: number; comments: number }; likes: unknown[] },
>({ _count, likes, ...post }: T) {
  return {
    ...post,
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

@Injectable()
export class PostService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly storage: StorageService,
  ) {}

  async create(userId: string, dto: CreatePostDto, image?: Buffer) {
    const content = dto.content?.trim() || null;
    if (!content && !image) {
      throw postEmpty();
    }
    const postId = randomUUID();
    const folder = `users/${userId}/posts/${postId}`;
    const imagePath = image
      ? await this.storage.saveImage(image, folder, 'image', PHOTO_RESIZE)
      : null;

    try {
      const post = await this.prisma.post.create({
        data: {
          id: postId,
          content,
          authorId: userId,
          images: imagePath ? { create: { image: imagePath } } : undefined,
        },
        select: postSelect(userId),
      });
      return toPost(post);
    } catch (error) {
      if (imagePath) {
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
}
