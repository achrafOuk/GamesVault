import {
  Body,
  Controller,
  Post,
  Get,
  HttpCode,
  HttpStatus,
  Res,
  UseGuards,
  Req,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { Public } from './decorators/public.decorator';
import { CurrentUser } from './decorators/current-user.decorator';
import type { Request, Response } from 'express';
import { AuthGuard } from '@nestjs/passport';
import { User } from '../users/entities/user.entity';

declare module 'express' {
  export interface Request {
    user: User;
  }
}

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Public()
  @Post('register')
  async register(@Body() registerDto: RegisterDto) {
    return this.authService.register(registerDto);
  }

  @Public()
  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(
    @Body() loginDto: LoginDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    const { access_token } = await this.authService.login(loginDto);
    if (!access_token) {
      throw new Error('Login failed');
    }
    res.cookie('access_token', access_token, {
      httpOnly: true,
      secure: false, // set false for local http
      sameSite: 'lax', // 'strict' | 'lax' | 'none'
      maxAge: 60 * 60 * 1000, // 1 hour
    });
  }

  @Public()
  @Post('logout')
  // @UseGuards(AuthGuard('jwt'))
  @HttpCode(HttpStatus.OK)
  async logout(@Res({ passthrough: true }) res: Response) {
    res.clearCookie('access_token');
  }

  @Get('me')
  async getMe(@Req() req: Request) {
    return this.authService.getMe(req.user.id);
  }
}
