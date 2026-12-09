import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { UserModule } from '../user/user.module';
import { RealtimeModule } from '../realtime/realtime.module';

@Module({
  imports: [UserModule, RealtimeModule],
  controllers: [AuthController],
  providers: [AuthService],
})
export class AuthModule {}