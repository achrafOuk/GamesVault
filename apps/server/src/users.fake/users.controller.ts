import { Body, Controller, Get, Post, Req, Res } from '@nestjs/common';
import { UsersService } from './users.service';

import type { Request, Response } from 'express';
import { ApiBody, ApiProperty, ApiResponse } from '@nestjs/swagger';

class UserDto {
  @ApiProperty()
  username: string;
}

class UserOutDto {
  @ApiProperty()
  username: string;

  @ApiProperty()
  id: number;
}

class Success {
  success: true;
}

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post('/login')
  @ApiBody({ type: UserDto })
  @ApiResponse({ type: Success })
  async login(
    @Body() body: UserDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    ////////console.log(body);
    let id = await this.usersService.login(body.username);
    res.cookie('access_token', id, {
      httpOnly: true,
      secure: true, // set false for local http
      sameSite: 'lax', // 'strict' | 'lax' | 'none'
      maxAge: 60 * 60 * 1000, // 1 hour
    });
    return { success: true };
  }

  @Get('/friends')
  @ApiResponse({ type: [UserOutDto] })
  async getFriends(@Req() req: Request) {
    let userId: string = req.cookies.access_token;
    return this.usersService.findFriends(+userId);
  }

  @Get('/friends/online')
  @ApiResponse({type: [UserOutDto]})
  async getOnlineFriends(@Req() req: Request)
  {
    return this.usersService.getOnlineUser();
  }
}
