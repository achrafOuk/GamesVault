import { forwardRef, Module } from '@nestjs/common';
import { MatchMakingService } from './match-making.service';
import { MatchMakingController } from './match-making.controller';
import { UsersModule } from 'src/users/users.module';
import { MatchmakingGateway } from './matchmaking.gateway';
import { AuthService } from 'src/auth/auth.service';
import { AuthModule } from 'src/auth/auth.module';

@Module({
  imports: [
    forwardRef(() => AuthModule),  // makes AuthService available
    forwardRef(() => UsersModule),
  ],
  controllers: [MatchMakingController],
  providers: [MatchMakingService, MatchmakingGateway], // remove AuthService here
  exports: [MatchMakingService, MatchmakingGateway]
})

export class MatchMakingModule {}
