import { forwardRef, Module } from '@nestjs/common';
import { MatchMakingService } from './match-making.service';
import { MatchMakingController } from './match-making.controller';
import { UsersModule } from 'src/users/users.module';
import { MatchmakingGateway } from './matchmaking.gateway';
import { AuthModule } from 'src/auth/auth.module';
import { TeamService } from './services/team.service';
import { TeamPlayerService } from './services/team-player.service';
import { TeamStateService } from './services/team-state.service';
import { InviteService } from './services/invite.service';
import { MatchmakingQueueService } from './services/matchmaking-queue.service';
import { FootballStrategy } from './strategies/football.strategy';
import { ExplosionKittensStrategy } from './strategies/explosion-kittens.strategy';
import { GameTypeStrategyFactory } from './strategies/game-type-strategy.factory';
import { GameModule } from 'src/game/game.module';
import { ExplodingkittensModule } from 'src/explodingkittens/explodingkittens.module';

@Module({
  imports: [
    forwardRef(() => AuthModule), // makes AuthService available
    forwardRef(() => UsersModule),
    forwardRef(() => GameModule),
    ExplodingkittensModule,
  ],
  controllers: [MatchMakingController],
  providers: [
    // Legacy service (kept for backward compatibility during transition)
    MatchMakingService,
    MatchmakingGateway,
    // New service layer
    TeamService,
    TeamPlayerService,
    TeamStateService,
    InviteService,
    MatchmakingQueueService,
    // Strategies
    FootballStrategy,
    ExplosionKittensStrategy,
    GameTypeStrategyFactory,
  ],
  exports: [
    MatchmakingGateway,
    TeamService,
    TeamPlayerService,
    TeamStateService,
    InviteService,
    MatchmakingQueueService,
  ],
})
export class MatchMakingModule {}
