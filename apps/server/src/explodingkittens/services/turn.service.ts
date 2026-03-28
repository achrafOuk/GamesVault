import { ExplodingkittensGame, Player } from "@ft_transcendence/shared";
import { Injectable } from "@nestjs/common";

export class TurnService {
	// private players: Player[];

	// public initPlayer(players: Player[]) {
	// 	this.players = players;
	// }
	constructor(private game: ExplodingkittensGame) {}

	public isPlayerTurn(playerId: Player["id"]) {
		return this.game.turnOrder[this.game.currentTurnIndex] === playerId;
	}

	public nextTurn(
		currentPlayerDrawCount: number = 1,
		nextPlayerDrawCount: number = 1,
	) {
		const totalPlayers = this.game.turnOrder.length;
		const currentPlayerId = this.game.turnOrder[this.game.currentTurnIndex];
		const currentPlayer = this.game.Players.find(
			(p) => p.id === currentPlayerId,
		);
		if (currentPlayer?.draw_count != null) {
			currentPlayer.draw_count = currentPlayerDrawCount;
			// currentPlayer.time_limit = this.timelimit;
		}
		do {
			this.game.currentTurnIndex =
				(this.game.currentTurnIndex + 1) % totalPlayers;
			const nextPlayerId = this.game.turnOrder[this.game.currentTurnIndex];
			const nextPlayer = this.game.Players.find((p) => p.id === nextPlayerId);
			console.log(
				"in turn before:",
				this.game.Players.map((p) => `${p.id} ${p.status}`),
			);
			if (nextPlayer?.isAlive) {
				nextPlayer.draw_count = nextPlayerDrawCount;
				console.log(
					"in turn:",
					this.game.Players.map((p) => `${p.id} ${p.status}`),
				);
				break;
			}
			this.game.currentTurnIndex += 1;
		} while (true);
		this.setCurrentPlayer(this.game);
	}

	public setCurrentPlayerTurn() {
		this.game.Players = this.game.Players.map((p) => ({
			...p,
			isTurn: p.id === this.game.turnOrder[this.game.currentTurnIndex],
			status:
				p.id === this.game.turnOrder[this.game.currentTurnIndex]
					? "thinking"
					: "waiting",
		}));
	}

	public determinePlayOrder() {
		console.log("turn service:", this.game);
		this.game.turnOrder = [...this.game.Players]
			.sort(() => Math.random() - 0.5)
			.map((p) => p.id);
		this.game.currentTurnIndex = 0;
	}

	public getCurrentPlayer() {
		return this.game.Players.find((p) => p.isTurn);
	}

	private setCurrentPlayer(game: ExplodingkittensGame) {
		////console.log("setCurrentPlayer: game.turnOrder:", );
		game.Players = game.Players.map((p) => ({
			...p,
			isTurn: p.id === game.turnOrder[game.currentTurnIndex],
			status:
				p.id === game.turnOrder[game.currentTurnIndex] ? "thinking" : "waiting",
		}));
	}
}
