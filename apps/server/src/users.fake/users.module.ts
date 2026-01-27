import { forwardRef, Module } from '@nestjs/common';
import { UsersService } from './users.service';
import { UsersController } from './users.controller';
import { UsersSessionGateway } from '../users/users-session.gateway';
// import { MatchMakingService } from 'src/match-making/match-making.service';
import { MatchMakingModule } from 'src/match-making/match-making.module';

@Module({
  imports: [forwardRef(() => MatchMakingModule)],
  controllers: [UsersController],
  providers: [UsersService, UsersSessionGateway],
  exports: [UsersService],
})
export class UsersModule {}
