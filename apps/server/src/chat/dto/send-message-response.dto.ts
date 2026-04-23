import { ApiProperty } from "@nestjs/swagger";

export class SendMessageResponseDto {
	@ApiProperty({ example: 45 })
	id!: number;

	@ApiProperty({ example: 12 })
	chatId!: number;

	@ApiProperty({ example: 7 })
	senderId!: number;

	@ApiProperty({ example: "Hello there" })
	message!: string;

	@ApiProperty({ example: "2026-04-23T10:20:00.000Z" })
	createdAt!: Date;

	@ApiProperty({ example: null, nullable: true })
	recieverReadAt!: Date;
}
