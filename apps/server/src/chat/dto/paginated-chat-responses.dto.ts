import { ApiProperty } from "@nestjs/swagger";
import { PaginationMetaDto } from "../../games/dto/pagination-meta.dto";
import { ContactResponseDto } from "./contact-response.dto";
import { ChatMessageResponseDto } from "./chat-message-response.dto";

export class PaginatedContactsResponseDto {
	@ApiProperty({ type: [ContactResponseDto] })
	data!: ContactResponseDto[];

	@ApiProperty({ type: () => PaginationMetaDto })
	meta!: PaginationMetaDto;
}

export class PaginatedChatMessagesResponseDto {
	@ApiProperty({ type: [ChatMessageResponseDto] })
	data!: ChatMessageResponseDto[];

	@ApiProperty({ type: () => PaginationMetaDto })
	meta!: PaginationMetaDto;
}
