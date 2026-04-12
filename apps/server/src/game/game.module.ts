import { forwardRef, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { GameGateway } from './game.gateway';
import { GameService } from './game.service';
import { GameController } from './game.controller';
import { AuthModule } from '../auth/auth.module';
import { UsersModule } from 'src/users/users.module';
import { Match } from './entities/match.entity';
import { PlayerMatchStats } from './entities/player-match-stats.entity';
import { GamesModule } from '../games/games.module';
import { AchievementsModule } from 'src/achievements/achievements.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Match, PlayerMatchStats]),
    forwardRef(() => AuthModule),
    forwardRef(() => UsersModule),
    forwardRef(() => AchievementsModule), // <-- Add this line to import
    GamesModule,
  ],
  providers: [GameGateway, GameService],
  controllers: [GameController],
  exports: [GameService],
})
export class GameModule {}
