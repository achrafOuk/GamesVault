import {
	Card,
	CardType,
	ExplodingkittensGame,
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
		attacker!.draw_count = 0;

		return { action: "attack", targetPlayerId: attackerId };
	}

	public handleMultipleCardsEffect(
		cards: Card[],
		player: Player,
		options?: {
			selected_player_id?: Player["id"];
			selected_card_name?: CardType;
		},
	) {
		this.game.active_card_data = {
			selector_player_id: player.id,
			selected_player_id: undefined,
			selected_card_name: "two_of_a_kind",
		};
		this.playerAction.setPlayerStatus(player, "select_player");
		return { action: "two_of_a_kind" as const };
	}
}
