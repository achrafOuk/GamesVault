import {
	Entity,
	PrimaryGeneratedColumn,
	Column,
	ManyToOne,
	JoinColumn,
	Unique,
} from "typeorm";
import { User } from "../../users/entities/user.entity";
import { GameType } from "./game-type.enum";

@Entity("users_game_profile")
@Unique(["user", "gameType"])
export class UsersGameProfile {
	@PrimaryGeneratedColumn({ name: "stats_id" })
	statsId: number;

	@ManyToOne(
		() => User,
		(user) => user.gameProfiles,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "user_id", referencedColumnName: "id" })
	user: User;

	@Column({
		name: "game_type",
		type: "enum",
		enum: GameType,
	})
	gameType: GameType;

	@Column({ type: "int", default: 0 })
	win: number;

	@Column({ type: "int", default: 0 })
	loss: number;

	@Column({ type: "int", default: 0 })
	played: number;

	@Column({ type: "int", default: 0 })
	xp: number;

	@Column({ type: "int", default: 1 })
	level: number;
}
