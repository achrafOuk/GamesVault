import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { GameService } from './game/game.service';
import { GameGateway } from './game/game.gateway';
import { UsersModule } from './users/users.module';

@Module({
  imports: [UsersModule],
  controllers: [ AppController],
  providers: [ AppService, GameService, GameGateway],
})
export class AppModule {}
