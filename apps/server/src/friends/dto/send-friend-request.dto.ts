import { IsNotEmpty, IsNumber } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class SendFriendRequestDto {
    @ApiProperty()
    @IsNumber()
    @IsNotEmpty()
    friend_id: number;
}
