import { ApiProperty } from "@nestjs/swagger";

export class NotificationCountDTO
{
    @ApiProperty()
    count:number;

}