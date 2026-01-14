import { Body, Controller, Post } from '@nestjs/common';
import { UsersService } from './users.service';

class UserDto {
  username: string;
}

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post('/login')
  async login(@Body() body: UserDto) {
    console.log(body);
    return await this.usersService.login(body.username);
  }
}
