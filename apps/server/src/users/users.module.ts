import { Module } from '@nestjs/common';
import { UsersService } from './users.service';
import { UsersController } from './users.controller';
import { JwtService } from '@nestjs/jwt';
import { OnlineUserGateway } from './online-user.gateway';
import { MatchMakingService } from 'src/match-making/match-making.service';

@Module({
  controllers: [UsersController],
  providers: [UsersService, JwtService, OnlineUserGateway, MatchMakingService],
  exports: [UsersService]
})
export class UsersModule {}
