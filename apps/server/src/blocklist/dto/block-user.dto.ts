import { IsNotEmpty, IsNumber } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class BlockUserDto {
    @ApiProperty()
    @IsNumber()
    @IsNotEmpty()
    blocked_user_id: number;
}
