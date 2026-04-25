import { ApiProperty } from "@nestjs/swagger";

/** Query validation for `page` / `limit` (pair with {@link PaginationMetaDto} on list responses). */
export { PaginationQueryDto } from "./pagination-query.dto";

export class PaginationMetaDto {
	@ApiProperty({ description: "Total number of rows across all pages" })
	total: number;

	@ApiProperty({ description: "Current page (1-based)" })
	page: number;

	@ApiProperty({ description: "Page size" })
	limit: number;

	@ApiProperty({ description: "Total number of pages" })
	totalPages: number;
}
