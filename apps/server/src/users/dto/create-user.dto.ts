import { ApiProperty } from "@nestjs/swagger";
import { IsOptional, IsString, MaxLength, MinLength } from "class-validator";

export class CreateUserDto {
	@ApiProperty()
	@IsString({ message: "firstName must be a string" })
	@MaxLength(100, { message: "firstName must not exceed 100 characters" })
	firstName: string;

	@ApiProperty()
	@IsString({ message: "lastName must be a string" })
	@MaxLength(100, { message: "lastName must not exceed 100 characters" })
	lastName: string;

	@ApiProperty()
	@IsString({ message: "email must be a string" })
	@MaxLength(100, { message: "email must not exceed 100 characters" })
	email: string;

	@ApiProperty()
	@IsString({ message: "nickname must be a string" })
	@MaxLength(50, { message: "nickname must not exceed 50 characters" })
	nickname: string;

	@ApiProperty()
	@IsString({ message: "password must be a string" })
	@MinLength(8, { message: "password must be at least 8 characters long" })
	@MaxLength(128, { message: "password must not exceed 128 characters" })
	password: string;

	// @ApiProperty({ required: false })
	// @IsOptional()
	// @IsString({ message: "profilePic must be a string" })
	// profilePic: string;
}
