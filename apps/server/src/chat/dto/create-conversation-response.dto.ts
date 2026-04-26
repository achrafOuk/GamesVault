import { ApiProperty } from "@nestjs/swagger";

export class CreateConversationResponseDto {
	@ApiProperty({
		description:
			"Creation result body. Empty because endpoint currently returns no payload.",
		// example: 5,
		required: true
	})
	conversationId!: number;
}
