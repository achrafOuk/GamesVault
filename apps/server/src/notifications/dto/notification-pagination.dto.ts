import { ApiProperty } from "@nestjs/swagger";
import { PaginationMetaDto } from "../../games/dto/pagination-meta.dto";
import { NOTIFICATION_TYPES } from "../entities/notification.entity";
import type { NotificationType } from "../entities/notification.entity";

export class NotificationDto {
	@ApiProperty({ description: "Notification id" })
	id: number;

	@ApiProperty({ description: "Owner user id" })
	userId: number;

	@ApiProperty({
		description: "Notification type",
		enum: NOTIFICATION_TYPES,
		enumName: "NotificationType",
	})
	type: NotificationType;

	@ApiProperty({
		description: "Notification body",
	})
	message: string;

	@ApiProperty({ description: "Whether the notification has been read" })
	isRead: boolean;

	@ApiProperty({
		type: String,
		format: "date-time",
		description: "Creation timestamp",
	})
	createdAt: Date;
}

export class PaginatedNotification {
	@ApiProperty({
		type: [NotificationDto],
		description: "Page of notifications",
	})
	data: NotificationDto[];

	@ApiProperty({ type: () => PaginationMetaDto })
	meta: PaginationMetaDto;
}
