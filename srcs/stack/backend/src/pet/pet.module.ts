import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module';
import { PetController } from './pet.controller';
import { PetService } from './pet.service';
import { StorageModule } from '../storage/storage.module';
import { NotificationModule } from '../notification/notification.module';

@Module({
  imports: [PrismaModule, StorageModule, NotificationModule],
  controllers: [PetController],
  providers: [PetService],
})
export class PetModule {}
