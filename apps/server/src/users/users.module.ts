import { Module } from '@nestjs/common';
import { UsersService } from './users.service';
import { UsersController } from './users.controller';
import { JwtService } from '@nestjs/jwt';
import { OnlineUserGateway } from './online-user.gateway';

@Module({
  controllers: [UsersController],
  providers: [UsersService, JwtService, OnlineUserGateway],
})
export class UsersModule {}
