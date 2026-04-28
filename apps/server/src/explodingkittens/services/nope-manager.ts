import { Card, ExplodingkittensGame, Player } from "@ft_transcendence/shared";
import { PlayerAction } from "./playeraction";
import { CardEffectHandler } from "./card-effect";

export class NopeManager {
	constructor(
		private game: ExplodingkittensGame,
		private playerAction: PlayerAction, // service to set player status
		private cardEffect: CardEffectHandler,
	) {}

	public isNopeStackActive(): boolean {
		return this.game.active_card_stack.length > 0;
	}

	public playerHasNopeCard(playerId: Player["id"]) {
		return this.playerAction.canPlayerPlaysNope(playerId);
	}

	public applyNopePhaseStatuses() {
		this.game.Players.forEach((p) => {
			if (!p.isAlive || p.status === "dead" || p.status === "offline") {
				return;
			}
			if (this.playerHasNopeCard(p.id)) {
				this.playerAction.setPlayerStatus(
					p,
					"waiting_for_play_or_not_nope_button",
				);
			} else {
				this.playerAction.setPlayerStatus(p, "waiting_for_player_response");
			}
		});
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

		if (!this.playerAction.isPlayerisAlive(player)) {
			return false;
		}
		const hasNope = this.playerAction.playerHasCard(player, "nope");
		return hasNope && !player.response_to_nope;
	}

	public clearActiveCardStack() {
		this.game.active_card_stack = [];
	}

	public playNopeCard() {
		for (let i = this.game.active_card_stack.length - 2; i >= 0; i--) {
			const currentCard = this.game.active_card_stack[i];
			const nextCard = this.game.active_card_stack[i + 1];
			currentCard.status =
				nextCard.status === "resolved" ? "canceled" : "resolved";
		}
	}

	public insertCardToActiveCardStack(cards: Card[], playerId: Player["id"]) {
		this.game.active_card_stack.push({
			player_id: playerId,
			card: cards,
			status: "resolved",
		});
	}

	public handleValidateNope(playerId: Player["id"]) {
		const player = this.game.Players.find((p) => p.id === playerId);
		if (!player || !player.isAlive) {
			return false;
		}
		const cards = player.hand.find((c) => c.name === "nope");
		if (!cards) {
			// //console.log('player has no nope card');
			return false;
		}
		const card_stack = this.game.active_card_stack;
		if (!card_stack.length) {
			// //console.log('card stack is empty');
			return false;
		}
		const last_nope_player = card_stack[card_stack.length - 1].player_id;
		const result = last_nope_player !== player.id && !player.response_to_nope;
		// //console.log('here in nope:', result);
		return result;
	}

	public canPlayNopeCard(excludePlayerId?: Player["id"]) {
		let players: Player[] = this.game.Players.filter(
			(p) => !p.response_to_nope && p.isAlive,
		);
		if (this.game.active_card_stack.length !== 0) {
			const current_player =
				this.game.active_card_stack[this.game.active_card_stack.length - 1]
					.player_id;
			players = players.filter((p) => p.id !== current_player);
		}
		if (excludePlayerId != null) {
			players = players.filter((p) => p.id !== excludePlayerId);
		}
		return players.some((p) => p.hand.some((c) => c.name === "nope"));
	}

	public handleRefuseToPlayNope(player: Player) {
		if (!this.handleValidateNope(player.id)) {
			return { error: "you cannot play nope card" };
		}
		this.playerAction.setPlayerStatus(player, "waiting");
		this.playerAction.setCanPlayNopeCard(player.id, true);
		if (!this.canPlayNopeCard()) {
			const currentPlayer = this.game.Players.find((p) => p.isTurn)!;
			this.playerAction.setPlayerStatus(currentPlayer, "thinking");
			this.game.Players.filter((p) => !p.isTurn)!.forEach((p) => {
				this.playerAction.setPlayerStatus(p, "waiting");
			});
			this.playerAction.resetNopeWindowStatuses();
			this.playNopeCard();
			const cards = this.game.active_card_stack.find(
				(c) => c.status === "resolved",
			)!;
			const result = this.cardEffect.handleCardsEffect(
				cards.card,
				currentPlayer,
			);
			this.clearActiveCardStack();
			this.playerAction.resetCanPlayNopeCard();
			return result;
		}
		this.applyNopePhaseStatuses();
		return { action: "waiting_for_play_or_not_nope_button" as const };
	}

	public resetCanPlayNopeCard() {
		this.game.Players.forEach((p) => {
			this.playerAction.setCanPlayNopeCard(p.id, false);
			// //console.log('player status:', p.status);
		});
	}

	public handlePlayerNope(playerId: number, card: Card) {
		this.insertCardToActiveCardStack([card], playerId);
		this.playNopeCard();
		this.playerAction.setCanPlayNopeCard(playerId, false);
		if (this.canPlayNopeCard()) {
			this.applyNopePhaseStatuses();
			return { action: "waiting_for_play_or_not_nope_button" };
		}
		return { action: "resolved_nope_card" };
	}

	public resolveActiveCardStack():
		| { error: string }
		| {
				action: "resolved_active_card_stack";
				effect: unknown;
				originPlayerId: Player["id"];
		  }
		| { action: "action_canceled_by_nope" } {
		if (this.game.active_card_stack.length === 0) {
			return { error: "no active card stack" };
		}
		const bottom = this.game.active_card_stack[0];
		this.playerAction.resetNopeWindowStatuses();

		if (bottom.status === "canceled") {
			this.clearActiveCardStack();
			this.playerAction.resetCanPlayNopeCard();
			return { action: "action_canceled_by_nope" };
		}
		if (bottom.status === "resolved") {
			const player = this.game.Players.find((p) => p.id === bottom.player_id);
			if (!player) {
				this.clearActiveCardStack();
				this.playerAction.resetCanPlayNopeCard();
				return { error: "player not found" };
			}
			const effect = this.cardEffect.handleCardsEffect(bottom.card, player);
			this.clearActiveCardStack();
			this.playerAction.resetCanPlayNopeCard();
			return {
				action: "resolved_active_card_stack",
				effect,
				originPlayerId: bottom.player_id,
			};
		}
		this.clearActiveCardStack();
		this.playerAction.resetCanPlayNopeCard();
		return { error: "invalid stack state" };
	}
}
