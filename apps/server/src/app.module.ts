import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { TodosService } from './todos/todos.service';
import { TodosController } from './todos/todos.controller';
import { GameService } from './game/game.service';
import { GameGateway } from './game/game.gateway';

@Module({
  imports: [],
  controllers: [TodosController, AppController],
  providers: [TodosService, AppService, GameService, GameGateway],
})
export class AppModule {}
