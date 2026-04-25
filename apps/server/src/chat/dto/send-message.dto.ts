import { IsNotEmpty, IsString, IsInt, MaxLength } from "class-validator";
import { Type } from "class-transformer";
import { ApiProperty } from "@nestjs/swagger";

export class SendMessageDto {
	@ApiProperty({ description: "Message text", example: "Hello!" })
	@IsString()
	@IsNotEmpty()
	@MaxLength(100)
	message: string;

	@Type(() => Number)
	@IsInt({ message: "chatid must be an integer" })
	@IsNotEmpty({ message: "chatid is required" })
	chatid: number;
}
