import {
	Card,
	ExplodingkittensGame,
	MakeMove,
	Player,
} from "@ft_transcendence/shared";

export class CardValidator {
	public resolveCardsFromHand(player: Player, ids: number[]): Card[] | null {
		const resolved: Card[] = [];

		for (const id of ids) {
			const card = player.hand.find((c) => c.id === id);
			if (!card) {
				return null;
			}
			resolved.push(card);
		}
		return resolved;
	}

	private validateCardCount(selectedCards: Card[]) {
		return selectedCards.length < 1 || selectedCards.length > 3;
	}

	private validateCardsAreSame(selectedCards: Card[]) {
		const cardName = selectedCards[0].name;
		return selectedCards.every((c) => c.name === cardName);
	}

	private validateSingleCardRules(selectedCards: Card[]) {
		if (selectedCards.length !== 1) return false;
		const name = selectedCards[0].name;
		const forbidden = ["nope", "defuse", "exploding-kitten"];
		return name.includes("cat") || forbidden.includes(name);
	}

	private validateOwnership(player: Player, selectedCards: Card[]): boolean {
		const cardName = selectedCards[0].name;
		const ownedCount = player.hand.filter((c) => c.name === cardName).length;
		return ownedCount >= selectedCards.length;
	}

	public validatePlayedCards(player: Player, selectedCards: Card[]) {
		// Must play 1–3 cards
		if (this.validateCardCount(selectedCards)) {
			return { error: "you must select 1 to 3 cards" };
		}
		// All cards must be the same type
		if (!this.validateCardsAreSame(selectedCards)) {
			return { error: "All cards must be of the same type" };
		}
		if (this.validateSingleCardRules(selectedCards)) {
			const card = selectedCards[0].name;
			return { error: `you cannot select one of ${card}` };
		}

		if (!this.validateOwnership(player, selectedCards)) {
			return { error: `you cannot play cards you don't own` };
		}
	}

	public handleValidateCards(
		move: Extract<MakeMove, { action: "play_card" }>,
		player: Player,
	) {
		const cardIds: number[] = move.selected_card as number[];
		// resolve the cards from the hand
		const cards = this.resolveCardsFromHand(player!, cardIds);
		//////console.log("resolved cards:", cards);
		if (!cards) {
			return { error: "you cannot play card(s) you don't have" };
		}
		// Validate the selected cards
		const validateSelectedCards = this.validatePlayedCards(player!, cards);
		if (validateSelectedCards) {
			return validateSelectedCards.error;
		}
	}
}
