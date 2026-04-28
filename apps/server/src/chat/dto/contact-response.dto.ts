import { ApiProperty } from "@nestjs/swagger";

export class ContactResponseDto {
	@ApiProperty({ example: 12 })
	id!: number;

	@ApiProperty({ example: "johnny" })
	nickname!: string;

	@ApiProperty({ example: "John" })
	firstName!: string;

	@ApiProperty({ example: "Doe" })
	lastName!: string;

	@ApiProperty({ example: true })
	isOnline!: boolean;

	@ApiProperty({ example: "https://cdn.example.com/avatar.png" })
	ProfilePic!: string;

	@ApiProperty({ example: "hey there", nullable: true })
	last_message!: string;

	@ApiProperty({ example: "2026-04-23T10:15:00.000Z", nullable: true })
	sendAt!: Date;

	@ApiProperty({ example: true, nullable: true })
	isRead!: boolean;
}
