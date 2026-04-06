import {
	Entity,
	PrimaryColumn,
	Column,
	CreateDateColumn,
	ManyToOne,
	JoinColumn,
	OneToMany,
} from "typeorm";
import { Matches } from "./matches.entity";
import { GameType } from "./game-type.enum";

@Entity("game_room")
export class GameRoom {
	@PrimaryColumn({ type: "int" })
	id: number;

	@Column({
		type: "enum",
		enum: GameType,
	})
	game_type: GameType;

	@CreateDateColumn({ type: "timestamp" })
	created_at: Date;

	@OneToMany(
		() => Matches,
		(match) => match.gameRoom,
	)
	matches: Matches[];
}
