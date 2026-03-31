import {
	Card,
	CARDS_ASSETS,
	CardType,
	ExplodingkittensGame,
	MakeMove,
	Player,
} from "@ft_transcendence/shared";
import { PlayerAction } from "./playeraction";
import { TurnService } from "./turn.service";

export class CardEffectHandler {
	constructor(
		private game: ExplodingkittensGame,
		private playerAction: PlayerAction, // service to set player status
		private turnService: TurnService,
	) {}

	public handle(card: Card, player: Player) {
		const handler = this.effectMap[card.name];
		if (handler) {
			return handler(player);
		}
		return null; // unknown card
	}

	// Map card names to their handlers
	private effectMap: Record<string, (player: Player) => any> = {
		skip: (player) => this.handleSkip(player),
		"see-future": () => this.handleSeeFuture(),
		shuffle: () => this.handleShuffle(),
		attack: (player) => this.handleAttack(player),
		favor: (player) => this.handleFavor(player),
	};

	private handleSkip(player: Player) {
		console.log("skip:");
		this.skipTurn(player);
		return { action: "skip" };
	}

	private handleSeeFuture() {
		return { action: "see_future", cards: this.seeTheFuture() };
	}

	private handleShuffle() {
		this.shuffle(this.game.deck);
		return { action: "shuffle" };
	}

	private handleAttack(player: Player) {
		console.log("attack:");
		return this.attack_player(player.id);
	}

	private handleFavor(player: Player) {
		this.game.active_card_data = {
			selector_player_id: player.id,
			selected_player_id: undefined,
			selected_card_name: "favor",
		};
		this.playerAction.setPlayerStatus(player, "select_player");
		return { action: "favor" };
	}

	// --- Helper methods ---

	private skipTurn(player: Player) {
		player.draw_count = 0;
		this.turnService.nextTurn();
		this.turnService.setCurrentPlayerTurn();
		console.log("player:", player.status);
	}

	private seeTheFuture() {
		return this.game.deck.slice(0, 3);
	}

	private shuffle(deck: Card[]) {
		for (let i = deck.length - 1; i > 0; i--) {
			const j = Math.floor(Math.random() * (i + 1));
			[deck[i], deck[j]] = [deck[j], deck[i]];
		}
	}

	private attack_player(attackerId: Player["id"]) {
		// Implement attack logic
		// the attacker skip its turn and does not draw a card and the next player draw 2 cards
		const attacker = this.game.Players.find((p) => p.id === attackerId);
		this.turnService.nextTurn(0, 2);
		this.turnService.setCurrentPlayerTurn();
		attacker!.draw_count = 0;

		return { action: "attack", targetPlayerId: attackerId };
	}

	public handleMultipleCardsEffect(player: Player) {
		this.game.active_card_data = {
			selector_player_id: player.id,
			selected_player_id: undefined,
			selected_card_name: "two_of_a_kind",
		};
		this.playerAction.setPlayerStatus(player, "select_player");
		return { action: "two_of_a_kind" as const };
	}

	public handleCardsEffect(cards: Card[], player: Player) {
		switch (cards.length) {
			case 1:
				return this.handle(cards[0], player);
			case 2:
				return this.handleMultipleCardsEffect(player);
			case 3:
				this.game.active_card_data = {
					selector_player_id: player.id,
					selected_player_id: undefined,
					selected_card_name: "three_of_a_kind",
				};
				player.status = "select_player";
				return { action: "three_of_a_kind" as const };
		}
	}

	public hanldeGiveFavorCard(
		player: Player,
		selectedCardId: Card["id"],
		timelimit: number,
	) {
		const requesterPlayer = this.game.Players.find(
			(p) => p.id === this.game.active_card_data.selector_player_id,
		)!;
		const selectedCard = player?.hand.find((c) => c.id === selectedCardId)!;
		player.hand = player.hand.filter((c) => c.id !== selectedCardId);
		this.playerAction.resetPlayerTimeLimit(requesterPlayer, timelimit);
		//console.log('hanldeGiveFavorCard: requesterPlayer:', requesterPlayer.time_limit);
		// change the status of the players
		this.playerAction.setPlayerStatus(requesterPlayer, "waiting");
		this.playerAction.setPlayerStatus(player, "playing");
		requesterPlayer.hand.push(selectedCard);
	}

	public handleDrawExplodingKittens(player: Player) {
		const ekIndex = this.playerAction.getCardIndex(player, "exploding-kitten");
		if (!this.playerAction.playerHasDefuseCard(player)) {
			const [removedEk] = player.hand.splice(ekIndex, 1);
			const randomIndex = Math.floor(
				Math.random() * (this.game.deck.length + 1),
			);
			this.game.deck.splice(randomIndex, 0, removedEk);
			this.playerAction.setPlayerAsDead(player);
			this.turnService.nextTurn();
			this.turnService.setCurrentPlayerTurn();
		} else {
			this.playerAction.setPlayerStatus(player, "defuse_exploding_kitten");
		}
		this.game.pendingExplodingKittenPlayerId = player.id;
		return {
			action: "draw_exploding_kitten",
			card: CARDS_ASSETS["exploding-kitten"],
		};
	}

	public resolveNameCard(
		playerId: Player["id"],
		cardName: CardType,
		validCardNames: CardType[],
	) {
		const player = this.game.Players.find((p) => p.id === playerId);
		if (!player) return { error: "player not found" };
		if (player.status !== "name_card")
			return { error: "you are not in name_card state" };

		// if (targetId == null) return { error: "no target player selected" };

		const targetId = this.game.active_card_data.selected_player_id;
		const target = this.game.Players.find((p) => p.id === targetId)!;
		// if (!target || !target.isAlive) return { error: "invalid target player" };

		if (!validCardNames.includes(cardName))
			return { error: "invalid card name" };

		const cardIndex = target.hand.findIndex((c) => c.name === cardName);
		if (cardIndex !== -1) {
			const [transferredCard] = target.hand.splice(cardIndex, 1);
			player.hand.push(transferredCard);
		}

		this.game.active_card_data = {
			selector_player_id: undefined,
			selected_player_id: undefined,
			selected_card_name: undefined,
		};
		this.playerAction.resetStatusesAfterInteraction(player.id);

		return { action: "resolved_three_of_a_kind" as const };
	}

	public handleExplodingKittenResolution(
		playerId: Player["id"],
		move: { action: "defuse"; placement: number } | { action: "ek_explode" },
	): { error: string } | { action: string } {
		const game = this.game;
		const player = game.Players.find((p) => p.id === playerId);
		if (!player) return { error: "you are not in the room" };
		if (game.pendingExplodingKittenPlayerId !== playerId) {
			return { error: "you are not resolving an exploding kitten draw" };
		}
		const ekIndex = player.hand.findIndex((c) => c.name === "exploding-kitten");
		if (ekIndex === -1) return { error: "no exploding kitten in hand" };

		if (move.action === "defuse") {
			const hasDefuse = player.hand.some((c) => c.name === "defuse");
			if (!hasDefuse) return { error: "you do not have a defuse card" };
			if (move.placement < 0 || move.placement > game.deck.length - 1) {
				move.placement = 0;
			}
			// const defuseCard = player.hand.find((c) => c.name === "defuse")!;
			// this.discardCards(player, [defuseCard]);
			const ekIdx = player.hand.findIndex((c) => c.name === "exploding-kitten");
			const [removedEk] = player.hand.splice(ekIdx, 1);
			const placement = move.placement;
			game.deck.splice(placement, 0, removedEk);
			game.pendingExplodingKittenPlayerId = undefined;
			// this.drawCard(player);
			// this.turnService.nextTurn(this.game);
			this.turnService.nextTurn();
			this.turnService.setCurrentPlayerTurn();
			return { action: "defuse" };
		}

		if (move.action === "ek_explode") {
			const [removedEk] = player.hand.splice(ekIndex, 1);
			this.game.discard.push(removedEk);
			game.pendingExplodingKittenPlayerId = undefined;
			this.turnService.nextTurn();
			this.playerAction.setPlayerAsDead(player);
			this.turnService.setCurrentPlayerTurn();
			// this.turnService.nextTurn(this.game);
			return { action: move.action };
		}

		return { error: "invalid move" };
	}

	public resolveTwoOfAKind(attacker: Player, attacked: Player) {
		if (attacked.hand.length === 0) {
			return { error: "target player has no cards" as const };
		}
		const idx = Math.floor(Math.random() * attacked.hand.length);
		const [selectedCard] = attacked.hand.splice(idx, 1);
		attacker.hand.push(selectedCard);
		this.game.active_card_data = {
			selector_player_id: undefined,
			selected_player_id: undefined,
			selected_card_name: undefined,
		};
		this.playerAction.resetStatusesAfterInteraction(attacker.id);
		return { action: "resolved_two_of_a_kind" as const };
	}

	public resloveThreeOfAKind(attacker: Player, attacked: Player) {
		attacker.status = "name_card";
		this.game.active_card_data = {
			selector_player_id: attacker.id,
			selected_player_id: attacked.id,
			selected_card_name: "three_of_a_kind",
		};
		return { action: "name_card" as const };
	}

	public handleSelectCardToGive(
		move: Extract<MakeMove, { action: "select_card_to_give" }>,
		player: Player,
		timelimit: number,
	) {
		const cardId = move.card_id;
		const requesterId = this.game.active_card_data.selector_player_id!;
		this.hanldeGiveFavorCard(player, cardId, timelimit);
		this.game.active_card_data = {
			selector_player_id: undefined,
			selected_player_id: undefined,
			selected_card_name: undefined,
		};
		this.playerAction.resetStatusesAfterInteraction(requesterId);
		return {
			action: "resolved_favor_card" as const,
			requesterPlayerId: requesterId,
		};
	}

	// private resloveFavor(attacker: Player, attacked: Player) {
	// 	if (attacked.hand.length === 0) {
	// 		this.playerAction.setPlayerStatus(attacked, "waiting");
	// 		this.playerAction.setPlayerStatus(attacker, "thinking");
	// 	} else {
	// 		this.playerAction.setPlayerStatus(attacked, "select_card_to_give");
	// 		this.playerAction.setPlayerStatus(attacker, "waiting_for_favor_card");
	// 	}

	// 	////console.log('player statuses in select:', room.getPlayers().map((p) => p.status));
	// }

	public selectPlayer(attacker: Player, attacked: Player) {
		const selectCard = this.game.active_card_data.selected_card_name;
		if (selectCard === "two_of_a_kind") {
			const result = this.resolveTwoOfAKind(attacker, attacked);
			return result;
		}

		if (selectCard === "three_of_a_kind") {
			const action = this.resloveThreeOfAKind(attacker, attacked);
			return action;
		}
		this.game.active_card_data = {
			selector_player_id: attacker.id,
			selected_player_id: attacked.id,
			selected_card_name: this.game.active_card_data.selected_card_name,
		};
		return { action: "favor", canAttack: attacked.hand.length > 0 };
	}
}
