import {
	Column,
	CreateDateColumn,
	Entity,
	PrimaryGeneratedColumn,
	ManyToOne,
	JoinColumn,
} from "typeorm";
import { User } from "../../users/entities/user.entity";

export const NOTIFICATION_TYPES = [
	"FRIEND_REQUEST",
	"NEW_ACHIEVEMENT",
	"NEW_LEVEL",
	"FRIEND_ACCEPT",
] as const;

// TODO : remove this
export type NotificationType = (typeof NOTIFICATION_TYPES)[number];

@Entity("notifications")
export class Notification {
	@PrimaryGeneratedColumn()
	id: number;

	@Column({ type: "int" })
	userId: number;

	@ManyToOne(() => User)
	@JoinColumn({ name: "userId" })
	user: User;

	@Column({
		type: "varchar",
		length: 70,
		// TODO : remove this
		nullable: true,
		default: "FRIEND_REQUEST",
	})
	type: NotificationType;

	@Column({ type: "text" })
	message: string;

	@Column({ type: "boolean", default: false })
	isRead: boolean;

	@CreateDateColumn()
	createdAt: Date;
}
