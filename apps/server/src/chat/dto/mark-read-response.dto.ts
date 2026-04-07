import { ApiProperty } from '@nestjs/swagger';

export class MarkReadResponseDto {
    @ApiProperty({ description: 'Whether the operation was successful', example: true })
    success: boolean;
}
