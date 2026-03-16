import { Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { generateSecret, generateURI, verify as otpVerify } from 'otplib';
import * as QRCode from 'qrcode';
import { UsersService } from '../users/users.service';

@Injectable()
export class TwoFaService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
  ) {}

  private async verifyCode(userId: number, code: string): Promise<void> {
    const user = await this.usersService.findWithTwoFaSecret(userId);
    if (!user || !user.twoFaSecret) {
      throw new UnauthorizedException('2FA not configured');
    }

    const isValid = (await otpVerify({ token: code, secret: user.twoFaSecret })).valid;
    if (!isValid) {
      throw new UnauthorizedException('Invalid 2FA code');
    }
  }

  async generateSecret(userId: number) {
    const user = await this.usersService.findOne(userId);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const secret = generateSecret();
    await this.usersService.updateTwoFa(userId, { twoFaSecret: secret });

    const otpauthUrl = generateURI({ secret, issuer: 'PingBang', label: user.email });
    const qrCodeDataUrl = await QRCode.toDataURL(otpauthUrl);

    return { secret, qrCodeDataUrl };
  }

  async enable(userId: number, code: string) {
    await this.verifyCode(userId, code);
    await this.usersService.updateTwoFa(userId, { isTwoFaEnabled: true });
    return { message: '2FA enabled successfully' };
  }

  async disable(userId: number, code: string) {
    await this.verifyCode(userId, code);
    await this.usersService.updateTwoFa(userId, { isTwoFaEnabled: false, twoFaSecret: null });
    return { message: '2FA disabled successfully' };
  }

  async verifyLogin(tempToken: string, code: string) {
    let payload: any;
    try {
      payload = this.jwtService.verify(tempToken);
    } catch {
      throw new UnauthorizedException('Invalid or expired token');
    }

    if (!payload.isTwoFaTemp) {
      throw new UnauthorizedException('Invalid token type');
    }

    await this.verifyCode(payload.id, code);

    const finalPayload = { id: payload.id, email: payload.email };
    return {
      access_token: this.jwtService.sign(finalPayload),
    };
  }
}
