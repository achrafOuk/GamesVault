import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class UserDto {
  @ApiProperty()
  @Type(() => Number)
  id: number;

  @ApiProperty()
  firstName: string;

  @ApiProperty()
  lastName: string;

  @ApiProperty()
  email: string;

  // @ApiProperty()
  // phoneNumber: string;

  @ApiProperty({ required: false })
  profilePic?: string;

  @ApiProperty()
  isOnline: boolean;
}
