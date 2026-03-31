import {
	type Card as tCard,
	CARDS_ASSETS,
	type MakeMove,
	type Player,
	type PlayerClient,
	type ExplodingkittensGame,
	type Card,
	type CardType,
} from "@ft_transcendence/shared";
import type { BlockquoteHTMLAttributes } from "react";

type ActionType =
	| "give_card"
	| "favor"
	| "two_of_a_kind"
	| "three_of_a_kind"
	| "select_nope_card_or_not"
	| "nope_waiting_others"
	| null;

// interface PlayerResult
// {
//     id: Player['id'],
//     name: Player['name'],
//     order: Player['order']
// }

type PlayerResult = Pick<Player, "id" | "name" | "order">;

interface ExplodingkittensStore {
	opponents: PlayerClient[];
	gameState: ExplodingkittensGame["status"];
	deck: number;
	isPlayerTurn: boolean;
	player: Player | null;
	discard: Card[];
	selectedCard: Card[];
	isSeeTheFutureOpen: boolean;
	seeTheFutureCards: Card[];
	canSelectPlayer: boolean;
	action: ActionType;
	nameCardOptions: Exclude<CardType, "exploding-kittens">;
	nameCardSelectedName: Exclude<CardType, "exploding-kittens">;
	// TODO: move this into share type
	gameResult: PlayerResult[];
	drawExplodingKittenCard: Card | null;
	playersTimeLimit: Pick<
		Player,
		"id" | "name" | "time_limit" | "isAlive" | "status"
	>;
	errorMessages: { id: number; text: string }[];

	setGameStatus: (
		game: Pick<
			ExplodingkittensStore,
			"opponents" | "gameState" | "deck" | "player" | "discard"
		>,
	) => void;
	setError: (error: ExplodingkittensStore["errorMessages"]) => void;
	setSeeFuture: () => void;
	setSelectPlayer: (action: ExplodingkittensStore["action"]) => void;
	setWaitForFavor: () => void;
}
