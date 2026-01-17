import { Module } from '@nestjs/common';
import { MatchMakingService } from './match-making.service';
import { MatchMakingController } from './match-making.controller';
import { UsersService } from 'src/users/users.service';

@Module({
  controllers: [MatchMakingController],
  providers: [MatchMakingService, UsersService],
  exports: [MatchMakingService]
})

export class MatchMakingModule {}
