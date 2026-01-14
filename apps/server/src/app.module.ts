import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { TodosService } from './todos/todos.service';
import { TodosController } from './todos/todos.controller';
import { GameService } from './game/game.service';
import { GameGateway } from './game/game.gateway';
import { UsersModule } from './users/users.module';

@Module({
  imports: [UsersModule],
  controllers: [TodosController, AppController],
  providers: [TodosService, AppService, GameService, GameGateway],
})
export class AppModule {}
