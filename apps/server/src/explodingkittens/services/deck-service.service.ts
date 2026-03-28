import { Card, CARDS_ASSETS, CardType } from "@ft_transcendence/shared";
import { Injectable } from "@nestjs/common";

export class DeckServiceService {
	private deckLength = 0;
	private deck: Card[] = [];

	constructor(private readonly playerCount: number) {}

	private loadCards(): Record<
		Exclude<CardType, "exploding-kitten" | "card-back">,
		number
	> {
		return {
			defuse: 6 - this.playerCount,
			attack: 4,
			skip: 4,
			favor: 4,
			shuffle: 4,
			"see-future": 5,
			nope: 5,
			"cat-beard": 4,
			"cat-hairy": 4,
			"cat-cattermelon": 4,
			"cat-rainbow": 4,
			"cat-tacocat": 4,
		};
	}

	private addCardsIntoDeck(): void {
		const cards = this.loadCards();

		for (const [cardType, count] of Object.entries(cards) as [
			CardType,
			number,
		][]) {
			for (let i = 0; i < count; i++) {
				this.deck.push({ id: this.deckLength++, ...CARDS_ASSETS[cardType] });
			}
		}
	}

	private shuffleDeck(): void {
		for (let i = this.deck.length - 1; i > 0; i--) {
			const j = Math.floor(Math.random() * (i + 1));
			[this.deck[i], this.deck[j]] = [this.deck[j], this.deck[i]];
		}
	}

	public insertExplodingKittens(): void {
		const count = this.playerCount - 1;
		for (let i = 0; i < count; i++) {
			const index = Math.floor(Math.random() * this.deck.length);
			this.deck.splice(index, 0, {
				id: this.deckLength++,
				...CARDS_ASSETS["exploding-kitten"],
			});
		}
	}

	public buildDeck(): void {
		this.addCardsIntoDeck();
		this.shuffleDeck();
		console.log("deck:", this.deck.length);
	}

	public getDeck(): Card[] {
		return this.deck;
	}
}
