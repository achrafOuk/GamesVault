import { Body, Controller, Post, Res } from '@nestjs/common';
import { UsersService } from './users.service';
import type { Response } from 'express';
import { ApiBody, ApiProperty } from '@nestjs/swagger';

class UserDto {
  @ApiProperty()
  username: string;
}

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post('/login')
  @ApiBody({ type: UserDto })
  async login(
    @Body() body: UserDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    console.log(body);
    let id = await this.usersService.login(body.username);
    res.cookie('access_token', id, {
      httpOnly: true,
      secure: true, // set false for local http
      sameSite: 'lax', // 'strict' | 'lax' | 'none'
      maxAge: 60 * 60 * 1000, // 1 hour
    });

    return { success: true };
  }
}
