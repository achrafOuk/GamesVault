import { forwardRef, Module } from '@nestjs/common';
import { MatchMakingService } from './match-making.service';
import { MatchMakingController } from './match-making.controller';
import { UsersModule } from 'src/users/users.module';
import { MatchmakingGateway } from './matchmaking.gateway';
import { AuthModule } from 'src/auth/auth.module';

@Module({
  imports: [
    forwardRef(() => AuthModule), // makes AuthService available
    forwardRef(() => UsersModule),
  ],
  controllers: [MatchMakingController],
  providers: [MatchMakingService, MatchmakingGateway],
  exports: [MatchMakingService, MatchmakingGateway],
})
export class MatchMakingModule {}
