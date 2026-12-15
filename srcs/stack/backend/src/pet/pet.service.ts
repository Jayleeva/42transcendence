import {
  BadRequestException,
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Prisma, NotificationType } from '../generated/prisma/client';
import { UpdatePetDto } from './dto/update-pet.dto';
import { CreatePetDto } from './dto/create-pet.dto';
import {
  PHOTO_RESIZE,
  AVATAR_RESIZE,
  StorageService,
} from '../storage/storage.service';
import { NotificationService } from '../notification/notification.service';

const petSelect = {
  id: true,
  name: true,
  species: true,
  race: true,
  birthDate: true,
  bio: true,
  avatar: true,
  createdAt: true,
  owner: { select: { id: true, username: true, avatar: true } },
} as const;

function toPetBirthDate(value: string): Date {
  const date = new Date(value);
  if (date > new Date()) {
    throw new BadRequestException({
      statusCode: 400,
      errors: [{ field: 'birthDate', code: 'BIRTHDATE_IN_FUTURE' }],
    });
  }
  return date;
}

function petNotFound() {
  return new NotFoundException({
    statusCode: 404,
    errors: [{ field: 'id', code: 'PET_NOT_FOUND' }],
  });
}

const MAX_PHOTOS = 28;
const photoSelect = { id: true, image: true, createdAt: true } as const;

function photoNotFound() {
  return new NotFoundException({
    statusCode: 404,
    errors: [{ field: 'photoId', code: 'PHOTO_NOT_FOUND' }],
  });
}

@Injectable()
export class PetService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly storage: StorageService,
    private readonly notificationService: NotificationService,
  ) {}

  create(ownerId: string, dto: CreatePetDto) {
    const { birthDate, ...rest } = dto;
    return this.prisma.pet.create({
      data: {
        ...rest,
        birthDate: birthDate ? toPetBirthDate(birthDate) : undefined,
        ownerId,
      },
      select: petSelect,
    });
  }

  async findOne(id: string) {
    const pet = await this.prisma.pet.findUnique({
      where: { id },
      select: petSelect,
    });

    if (!pet) {
      throw petNotFound();
    }
    return pet;
  }

  findByOwner(ownerId: string) {
    return this.prisma.pet.findMany({
      where: { ownerId },
      select: petSelect,
      orderBy: { createdAt: 'asc' },
    });
  }

  async findByUser(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { id: true },
    });

    if (!user) {
      throw new NotFoundException({
        statusCode: 404,
        errors: [{ field: 'id', code: 'USER_NOT_FOUND' }],
      });
    }
    return this.findByOwner(userId);
  }

  async update(userId: string, id: string, dto: UpdatePetDto) {
    await this.assertOwner(userId, id);

    const { birthDate, ...rest } = dto;
    const data: Prisma.PetUpdateInput = { ...rest };
    if (birthDate !== undefined) {
      data.birthDate = birthDate === null ? null : toPetBirthDate(birthDate);
    }

    try {
      return await this.prisma.pet.update({
        where: { id },
        data,
        select: petSelect,
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2025'
      ) {
        throw petNotFound();
      }
      throw error;
    }
  }

  //Same order as User -> save new avatar so a new file, update DB and delete the old file
  async updateAvatar(userId: string, id: string, buffer: Buffer) {
    const pet = await this.assertOwner(userId, id);

    const avatar = await this.storage.saveImage(
      buffer,
      `users/${userId}/pets/${id}/avatar`,
      'avatar',
      AVATAR_RESIZE,
    );

    let updated;
    try {
      updated = await this.prisma.pet.update({
        where: { id },
        data: { avatar },
        select: petSelect,
      });
    } catch (error) {
      //db failed so delete new file
      await this.storage.remove(avatar);
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2025'
      ) {
        throw petNotFound();
      }
      throw error;
    }
    //delete old file only when db is updated
    await this.storage.remove(pet.avatar);
    return updated;
  }

  //Same order as User -> delete DB first and after the file
  async removeAvatar(userId: string, id: string): Promise<void> {
    const pet = await this.assertOwner(userId, id);
    if (!pet.avatar) return;

    try {
      await this.prisma.pet.update({ where: { id }, data: { avatar: null } });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2025'
      ) {
        throw petNotFound();
      }
      throw error;
    }
    await this.storage.remove(pet.avatar);
  }

  async addPhoto(userId: string, id: string, buffer: Buffer) {
    await this.assertOwner(userId, id);

    const count = await this.prisma.petPhoto.count({ where: { petId: id } });
    if (count >= MAX_PHOTOS) {
      throw new BadRequestException({
        statusCode: 400,
        errors: [{ field: 'photo', code: 'PHOTO_LIMIT_REACHED' }],
      });
    }
    const image = await this.storage.saveImage(
      buffer,
      `users/${userId}/pets/${id}/photos`,
      'photo',
      PHOTO_RESIZE,
    );
    try {
      return await this.prisma.petPhoto.create({
        data: { image, petId: id },
        select: photoSelect,
      });
    } catch (error) {
      await this.storage.remove(image);
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        //foreign key (pet deleted)
        error.code === 'P2003'
      ) {
        throw petNotFound();
      }
      throw error;
    }
  }

  //For the gallery, newest first 
  async findPhotos(userId: string, id: string) {
    const pet = await this.prisma.pet.findUnique({
      where: { id },
      select: { id: true },
    });
    if (!pet) {
      throw petNotFound();
    }
    const photos = await this.prisma.petPhoto.findMany({
      where: { petId: id },
      select: {
        ...photoSelect,
        _count: { select: { likes: true } },
        likes: { where: { authorId: userId }, select: { id: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    return photos.map(({ _count, likes, ...photo }) => ({
      ...photo,
      likeCount: _count.likes,
      likedByMe: likes.length > 0,
    }));
  }

  async removePhoto(
    userId: string,
    id: string,
    photoId: string,
  ): Promise<void> {
    await this.assertOwner(userId, id);

    const photo = await this.prisma.petPhoto.findFirst({
      where: { id: photoId, petId: id },
      select: { image: true },
    });
    if (!photo) {
      throw photoNotFound();
    }
    try {
      await this.prisma.petPhoto.delete({ where: { id: photoId } });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2025'
      ) {
        throw photoNotFound();
      }
      throw error;
    }
    await this.storage.remove(photo.image);
  }

  //Like twice keep a single like
  async likePhoto(userId: string, id: string, photoId: string) {
    const photo = await this.assertPhotoOfPet(id, photoId);

    const result = await this.prisma.petPhotoLike.createMany({
      data: { authorId: userId, petPhotoId: photoId },
      skipDuplicates: true,
    });

    // Notify the pet owner only when a new like is created
    if (result.count > 0) {
      await this.notificationService.createNotification(
        photo.pet.ownerId,
        userId,
        NotificationType.PET_PHOTO_LIKE,
        { petPhotoId: photoId },
      );
    }

    return this.likeState(photoId, true);
  }

  async unlikePhoto(userId: string, id: string, photoId: string) {
    await this.assertPhotoOfPet(id, photoId);
    await this.prisma.petPhotoLike.deleteMany({
      where: { authorId: userId, petPhotoId: photoId },
    });
    return this.likeState(photoId, false);
  }

  private async likeState(photoId: string, liked: boolean) {
    const likeCount = await this.prisma.petPhotoLike.count({
      where: { petPhotoId: photoId },
    });
    return { liked, likeCount };
  }

  async remove(userId: string, id: string): Promise<void> {
    await this.assertOwner(userId, id);

    try {
      await this.prisma.pet.delete({ where: { id } });
      await this.storage.removeDir(`users/${userId}/pets/${id}`);
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2025'
      ) {
        throw petNotFound();
      }
      throw error;
    }
  }

  private async assertOwner(userId: string, petId: string) {
    const pet = await this.prisma.pet.findUnique({
      where: { id: petId },
      select: { ownerId: true, avatar: true },
    });

    if (!pet) {
      throw petNotFound();
    }
    if (pet.ownerId !== userId) {
      throw new ForbiddenException({
        statusCode: 403,
        errors: [{ field: 'id', code: 'PET_NOT_OWNER' }],
      });
    }
    return pet;
  }

  private async assertPhotoOfPet(id: string, photoId: string) {
    const photo = await this.prisma.petPhoto.findFirst({
      where: { id: photoId, petId: id },
      select: {
        id: true,
        pet: { select: { ownerId: true } },
      },
    });
    if (!photo) {
      const pet = await this.prisma.pet.findUnique({
        where: { id },
        select: { id: true },
      });
      throw pet ? photoNotFound() : petNotFound();
    }
    return photo;
  }
}
