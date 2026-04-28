import { CreateUserDto } from "./create-user.dto";
import { ApiProperty, PartialType } from "@nestjs/swagger";
import { IsOptional, IsString } from "class-validator";
import {
	DEFAULT_MAX_PROFILE_IMAGE_BYTES,
	MaxBase64ImageSize,
} from "../decorators/max-base64-image-size.decorator";

export class UpdateUserDto extends PartialType(CreateUserDto) {
	@ApiProperty({
		required: false,
		description: `Base64 data URL or small URL; decoded image size must be ≤ ${
			DEFAULT_MAX_PROFILE_IMAGE_BYTES / (1024 * 1024)
		}MB.`,
	})
	@IsOptional()
	@IsString({ message: "profilePic must be a string" })
	@MaxBase64ImageSize(DEFAULT_MAX_PROFILE_IMAGE_BYTES)
	profilePic?: string;
}
