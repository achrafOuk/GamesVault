import {
	Entity,
	PrimaryGeneratedColumn,
	Column,
	ManyToOne,
	JoinColumn,
	Unique,
} from "typeorm";
import { User } from "../../users/entities/user.entity";
import { GameRoom } from "./game-room.entity";

export enum Team {
	BLUE = "BLUE",
	RED = "RED",
}

@Entity("football_player_match_stats")
@Unique(["user", "game_room"])
export class FootballPlayerMatchStats {
	@PrimaryGeneratedColumn()
	id: number;

	@ManyToOne(
		() => User,
		(user) => user.football_player_stats,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "user_id" })
	user: User;

	@ManyToOne(() => GameRoom)
	@JoinColumn({ name: "game_room_id" })
	game_room: GameRoom;

	@Column()
	goals: number;

	@Column()
	assists: number;

	@Column({
		type: "enum",
		enum: Team,
	})
	team: Team;
}
