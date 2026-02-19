import { forwardRef, Module } from '@nestjs/common';
import { MatchMakingService } from './match-making.service';
import { MatchMakingController } from './match-making.controller';
import { UsersModule } from 'src/users/users.module';
import { MatchmakingGateway } from './matchmaking.gateway';
import { AuthModule } from 'src/auth/auth.module';
import { TeamService } from './services/team.service';
import { InviteService } from './services/invite.service';
import { MatchmakingQueueService } from './services/matchmaking-queue.service';
import { FootballStrategy } from './strategies/football.strategy';
import { ExplosionKittensStrategy } from './strategies/explosion-kittens.strategy';
import { GameTypeStrategyFactory } from './strategies/game-type-strategy.factory';
import { GameModule } from 'src/game/game.module';
import { ExplodingkittensService } from 'src/explodingkittens/explodingkittens.service';
import { ExplodingkittensModule } from 'src/explodingkittens/explodingkittens.module';

@Module({
  imports: [
    forwardRef(() => AuthModule), // makes AuthService available
    forwardRef(() => UsersModule),
    forwardRef(() => GameModule),
    ExplodingkittensModule, // Import ExplodingkittensModule
  ],
  controllers: [MatchMakingController],
  providers: [
    // Legacy service (kept for backward compatibility during transition)
    MatchMakingService,
    MatchmakingGateway,
    // New service layer
    TeamService,
    InviteService,
    MatchmakingQueueService,
    // Strategies
    FootballStrategy,
    ExplosionKittensStrategy,
    GameTypeStrategyFactory,
    ExplodingkittensService,
  ],
  exports: [
    MatchMakingService,
    MatchmakingGateway,
    TeamService,
    InviteService,
    MatchmakingQueueService,
  ],
})
export class MatchMakingModule {}
