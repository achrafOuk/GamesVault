import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  Res,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { TwoFaService } from './two-fa.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { TwoFaCodeDto, TwoFaLoginDto } from './dto/two-fa.dto';
import { Public } from './decorators/public.decorator';
import type { Request, Response } from 'express';
import { User } from '../users/entities/user.entity';
import { ApiOkResponse } from '@nestjs/swagger';
import { UserDto } from '../users/dto/user.dto';

declare module 'express' {
  export interface Request {
    user: User;
  }
}

@Controller('auth')
export class AuthController {
  constructor(
    private authService: AuthService,
    private twoFaService: TwoFaService,
  ) {}

  private setTokenCookie(res: Response, token: string) {
    res.cookie('access_token', token, {
      httpOnly: true,
      secure: false,
      sameSite: 'lax',
      maxAge: 24 * 60 * 60 * 1000,
    });
  }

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
    const result = await this.authService.login(loginDto);

    if ('requiresTwoFa' in result) {
      return { requiresTwoFa: true, tempToken: result.tempToken };
    }

    const { access_token } = result;
    this.setTokenCookie(res, access_token);
    return { token: access_token };
  }

  @Public()
  @Post('2fa/verify-login')
  @HttpCode(HttpStatus.OK)
  async verifyTwoFaLogin(
    @Body() dto: TwoFaLoginDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    const { access_token } = await this.twoFaService.verifyLogin(dto.tempToken, dto.code);
    this.setTokenCookie(res, access_token);
    return { token: access_token };
  }

  @Post('2fa/generate')
  async generateTwoFa(@Req() req: Request) {
    return this.twoFaService.generateSecret(req.user.id);
  }

  @Post('2fa/enable')
  @HttpCode(HttpStatus.OK)
  async enableTwoFa(@Req() req: Request, @Body() dto: TwoFaCodeDto) {
    return this.twoFaService.enable(req.user.id, dto.code);
  }

  @Post('2fa/disable')
  @HttpCode(HttpStatus.OK)
  async disableTwoFa(@Req() req: Request, @Body() dto: TwoFaCodeDto) {
    return this.twoFaService.disable(req.user.id, dto.code);
  }

  @Public()
  @Post('logout')
  @HttpCode(HttpStatus.OK)
  async logout(@Res({ passthrough: true }) res: Response) {
    res.clearCookie('access_token');
  }

  @Get('me')
  @ApiOkResponse({ type: UserDto })
  async getMe(@Req() req: Request) {
    return this.authService.getMe(req.user.id);
  }
}
