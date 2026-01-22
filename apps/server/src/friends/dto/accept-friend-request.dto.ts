import { IsNotEmpty, IsNumber } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class AcceptFriendRequestDto {
    @ApiProperty()
    @IsNumber()
    @IsNotEmpty()
    user_id: number;
}
