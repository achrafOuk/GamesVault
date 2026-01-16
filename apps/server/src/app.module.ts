import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { GameService } from './game/game.service';
import { GameGateway } from './game/game.gateway';
import { UsersModule } from './users/users.module';
import { MatchMakingModule } from './match-making/match-making.module';

@Module({
  imports: [UsersModule, MatchMakingModule],
  controllers: [ AppController],
  providers: [ AppService, GameService, GameGateway],
})
export class AppModule {}
