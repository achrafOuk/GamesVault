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

@Entity("exploding_kittens_results")
@Unique(["user", "game_room"])
export class ExplodingKittensResults {
	@PrimaryGeneratedColumn()
	id: number;

	@ManyToOne(
		() => User,
		(user) => user.ek_player_stats,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "user_id" })
	user: User;

	@ManyToOne(() => GameRoom)
	@JoinColumn({ name: "game_room_id" })
	game_room: GameRoom;

	@Column()
	score: number;

	@Column({ name: "is_winner" })
	isWinner: boolean;

	/** Total players in this game room (same value for all rows sharing `game_room`). */
	@Column({ name: "players_count", type: "int", default: 0 })
	playersCount: number;
}
