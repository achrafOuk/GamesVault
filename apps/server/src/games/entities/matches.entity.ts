import {
	Entity,
	PrimaryGeneratedColumn,
	Column,
	ManyToOne,
	JoinColumn,
} from "typeorm";
import { User } from "../../users/entities/user.entity";
import { GameRoom } from "./game-room.entity";

export enum Winner {
	RED = "RED",
	BLUE = "BLUE",
	DRAW = "DRAW",
}

@Entity("football_matches")
export class Matches {
	@PrimaryGeneratedColumn()
	id: number;

	@ManyToOne(
		() => GameRoom,
		(gameRoom) => gameRoom.matches,
	)
	@JoinColumn({ name: "game_room_id" })
	gameRoom: GameRoom;

	@Column({
		type: "enum",
		enum: Winner,
	})
	winner: Winner;

	@Column()
	blueScore: number;

	@Column()
	redScore: number;

	@Column()
	duration: number;

	@ManyToOne(
		() => User,
		(user) => user.mvpMatches,
		{ nullable: true }
	)
	@JoinColumn({ name: "mvp_id" })
	mvp: User | null;
}
