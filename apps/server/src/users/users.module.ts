import { Module, forwardRef } from '@nestjs/common';
import { UsersService } from './users.service';
import { UsersController } from './users.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from './entities/user.entity';
import { OnlineUserGateway } from './online-user.gateway';
import { AuthModule } from '../auth/auth.module';
import { UsersStatusService } from './users-status.service';

@Module({
  imports: [TypeOrmModule.forFeature([User]), forwardRef(() => AuthModule)],
  controllers: [UsersController],
  providers: [UsersService, OnlineUserGateway, UsersStatusService],
  exports: [UsersService, UsersStatusService],
})
export class UsersModule {}
