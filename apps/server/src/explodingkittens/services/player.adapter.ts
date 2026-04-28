import { ExplodingkittensGame, Player } from "@ft_transcendence/shared";

export class PlayerAdapter {
	initPlayerData(
		player: Pick<Player, "id" | "name"> & { profilePic?: string },
		timelimit: number,
	): Player {
		const result: Player = {
			...player,
			profilePic: player.profilePic ?? "",
			hand: [],
			isAlive: true,
			draw_count: 1,
			status: "waiting",
			order: 0,
			isTurn: false,
			time_limit: timelimit,
			response_to_nope: false,
		};
		return result;
	}

	playerToOpponents(player: Player, isTurn: boolean) {
		return {
			hand_count: player.hand.length,
			id: player.id,
			name: player.name,
			isAlive: player.isAlive,
			isTurn: isTurn,
			draw_count: player.draw_count,
			status: player.status,
			time_limit: player.time_limit,
			profilePic: player.profilePic,
		};
	}
}
