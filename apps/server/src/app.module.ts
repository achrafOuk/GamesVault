import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { TodosService } from './todos/todos.service';
import { TodosController } from './todos/todos.controller';

@Module({
  imports: [],
  controllers: [TodosController, AppController],
  providers: [TodosService, AppService],
})
export class AppModule {}
