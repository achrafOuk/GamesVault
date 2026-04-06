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
	)
	@JoinColumn({ name: "user_id" })
	user: User;

	@ManyToOne(() => GameRoom)
	@JoinColumn({ name: "game_room_id" })
	game_room: GameRoom;

	@Column()
	score: number;

	@Column()
	isWinner: boolean;
}
