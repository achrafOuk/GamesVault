import {
	CardType,
	ExplodingkittensGame,
	MakeMove,
	Player,
} from "@ft_transcendence/shared";

export class PlayerAction {
	private game: ExplodingkittensGame;

	constructor(game: ExplodingkittensGame) {
		this.game = game;
	}

	public setPlayerAsDead(player: Player) {
		player.status = "dead";
		player.isAlive = false;
		player.order = this.getAlivePlayers().length;
	}

	public playerDrawExplotionKittens(player: Player) {
		return this.playerHasCard(player, "exploding-kitten");
	}

	public getCardIndex(player: Player, cardname: CardType) {
		return player.hand.findIndex((c) => c.name === cardname);
	}

	public playerHasDefuseCard(player: Player) {
		return this.playerHasCard(player, "defuse");
	}

	public playerHasCard(player: Player, cardname: CardType) {
		return player.hand.some((card) => card.name === cardname);
	}

	public setPlayerStatus(player: Player, status: Player["status"]) {
		player.status = status;
	}

	public getAlivePlayers() {
		return this.game.Players.filter((p) => this.isPlayerisAlive(p));
	}

	desconnectPlayer() {}

	getAllPlayers() {
		return this.game.Players;
	}

	public isPlayerisAlive(player: Player) {
		return player?.isAlive && player.status !== "offline";
	}

	public isPlayerAlive(playerId: Player["id"]) {
		const player = this.game.Players.find((p) => p.id === playerId);
		return player != null && player.isAlive && player.status !== "offline";
	}

	public getCurrentPlayerWhoIsPlaying() {
		return this.game.Players.find((p) => p.isTurn)!;
	}

	public getPlayerTime(playerId: Player["id"]) {
		const player = this.game.Players.find((p) => p.id === playerId)!;
		return player.time_limit;
	}

	public canPlayerPlaysNope(playerId: Player["id"]) {
		let last_nope_owner = -1;

		if (this.game.active_card_stack.length) {
			last_nope_owner =
				this.game.active_card_stack[this.game.active_card_stack.length - 1]
					.player_id;

			if (last_nope_owner === playerId) {
				return false;
			}
		}

		const player = this.game.Players.find((p) => p.id === playerId)!;

		if (!this.isPlayerisAlive(player)) {
			return false;
		}

		const hasNope = this.playerHasCard(player, "nope");

		return hasNope && !player.response_to_nope;
	}

	public getPlayerHand(playerId: Player["id"]) {
		const player = this.game.Players.find((p) => p.id === playerId);
		if (!player) return [];
		return player.hand;
	}

	public getAlivePlayersCount() {
		return this.getAlivePlayers().length;
	}

	public getGameOrder() {
		return this.game.Players.map((p: Player) => ({
			id: p.id,
			name: p.name,
			order: p.order,
		})).sort((a, b) => a.order - b.order);
	}

	public getPlayerStatus(playerId: Player["id"]) {
		const player = this.game.Players.find((p) => p.id === playerId)!;
		return player.status;
	}

	public getRoomPlayers() {
		return this.game.Players;
	}

	public isPlayerInRoom(playerId: Player["id"]) {
		return this.game.Players.some((p) => p.id === playerId);
	}

	public resetPlayerTimeLimit(player: Player, timelimit: number) {
		player.time_limit = timelimit;
	}

	public resetAllAlivePlayersTimeLimits(timelimit: number) {
		this.game.Players.forEach((p) => {
			if (p.isAlive) {
				this.resetPlayerTimeLimit(p, timelimit);
			}
		});
	}

	public getOtherPlayersInTheRoom(playerId: Player["id"]) {
		// get other players in the room except the player itself
		return this.game.Players.filter((p) => p.id !== playerId);
	}

	public cannotPlayCard(move: MakeMove, player: Player) {
		return move.action === "play_card" && player.status !== "thinking";
	}

	public cannotEndTurn(move: MakeMove, player: Player) {
		return move.action === "end_turn" && player.status !== "thinking";
	}

	public setCanPlayNopeCard(playerId: Player["id"], canNegate: boolean) {
		const player = this.game.Players.find((p) => p.id === playerId)!;
		player.response_to_nope = canNegate;
	}

	public resetCanPlayNopeCard() {
		this.game.Players.forEach((p) => {
			this.setCanPlayNopeCard(p.id, false);
			// //console.log('player status:', p.status);
		});
	}

	public resetStatusesAfterInteraction(requesterPlayerId: Player["id"]) {
		this.game.Players.forEach((p) => {
			if (p.id === requesterPlayerId) {
				p.status = "thinking";
			} else if (p.isAlive) {
				p.status = "waiting";
			}
		});
	}

	public resetNopeWindowStatuses() {
		this.game.Players.forEach((p) => {
			if (
				p.status === "waiting_for_play_or_not_nope_button" ||
				p.status === "waiting_for_player_response"
			) {
				this.setPlayerStatus(p, p.isTurn ? "thinking" : "waiting");
			}
		});
	}
}
