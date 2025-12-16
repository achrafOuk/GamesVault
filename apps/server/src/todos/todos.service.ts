import {Injectable} from '@nestjs/common';
import {TodoDto} from "./dto/todo.dto";

@Injectable()
export class TodosService {
    private readonly todos: TodoDto[] = [];

    all(): TodoDto[] {
        // return new Promise((resolve, reject) => {
        //     setTimeout(() => {
        //         resolve(this.todos);
        //     }, 1)
        // });

        return this.todos;
    }

    one(id: number) {
        return this.todos.find((d) => d.id === id);
    }

    add(todo: Omit<TodoDto, "id">) {
        this.todos.push({...todo, id: this.todos.length + 1});
    }

    remove(id: number) {
        this.todos.filter((todo) => todo.id !== id)
    }

    update(id: number, todo: TodoDto) {
        const _todo_indx = this.todos.findIndex((t) => t.id === id);
        if (_todo_indx !== -1) {
            this.todos[_todo_indx] = todo;
        } else {
            throw Error("no todo found with id " + id);
        }
    }

}
