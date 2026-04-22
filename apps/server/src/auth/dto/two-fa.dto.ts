import { IsNotEmpty, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class TwoFaCodeDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  code: string;
}

export class TwoFaLoginDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  tempToken: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  code: string;
}


export class TwoFaGenerateResponseDto {
  @ApiProperty({required: true, description: 'The secret key for 2FA, used for backup and manual entry'})
  secret: string;
  
  @ApiProperty({required: true, description: 'Data URL for the QR code to scan with the authenticator app'})
  qrCodeDataUrl: string;
}

export class TwoFaVerifyLoginResponseDto {
  @ApiProperty({required: true, description: 'JWT token for authenticated access'})
  token: string;
}