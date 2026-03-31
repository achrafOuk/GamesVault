import { IsNotEmpty, IsString, MaxLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class SendMessageDto {
    @ApiProperty({ description: 'Message text', example: 'Hello!' })
    @IsString()
    @IsNotEmpty()
    @MaxLength(2000)
    message: string;
}
