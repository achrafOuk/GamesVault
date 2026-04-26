import { ApiPropertyOptional } from "@nestjs/swagger";
import { IsOptional, IsString } from "class-validator";
import { PaginationQueryDto } from "../../games/dto/pagination-meta.dto";

export class PaginatedContact extends PaginationQueryDto
{
    @ApiPropertyOptional({
        description: "Search contacts by nickname, first name, or last name",
        example: "john",
    })
    @IsOptional()
    @IsString()
    search?: string;
}