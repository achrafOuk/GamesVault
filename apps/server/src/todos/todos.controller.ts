import {Body, Controller, Get, Param, Post, Res} from '@nestjs/common';
import {TodosService} from "./todos.service";
import {CreateTodoDto} from "./dto/create-todo.dto";
import {ApiBody, ApiParam, ApiQuery, ApiResponse} from "@nestjs/swagger";
import {TodoDto} from "./dto/todo.dto";


@Controller('todos')
export class TodosController {
    constructor(private readonly todosService: TodosService) {}

    @Get()
    @ApiResponse({status: 200, type: [TodoDto], description: "list of todos"})
    @ApiResponse({status: 400, description: "error"})
    getTodos(): TodoDto[] {
        return this.todosService.all();
    }

    @Get(':id')
    @ApiParam({name: 'id', type: Number})
    @ApiResponse({type: TodoDto, description: 'one todos'})
    getOneTodo(@Param() params: {id: string}) {
        return this.todosService.one(Number(params.id));
    }

    @Post()
    @ApiBody({ type: CreateTodoDto})
    async addTodo(@Body() createTodoDto: CreateTodoDto) {
        return this.todosService.add(createTodoDto)
    }
}
