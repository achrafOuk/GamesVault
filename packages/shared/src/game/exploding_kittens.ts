export type CardType =
	| "exploding-kitten"
	| "defuse"
	| "skip"
	| "attack"
	| "shuffle"
	| "see-future"
	| "favor"
	| "nope"
	| "cat-tacocat"
	| "cat-hairy"
	| "cat-cattermelon"
	| "cat-rainbow"
	| "card-back"
	| "cat-beard";

export interface Card {
	id?: number;
	name: CardType;
	asset?: string;
	description?: string;
}

export interface Player {
	id: number;
	name: string;
	profilePic: string;
	hand: Card[];
	isAlive: boolean;
	draw_count: number;
	isTurn: boolean;
	status:
		| "thinking"
		| "playing"
		| "select_player"
		| "waiting"
		| "dead"
		| "offline"
		| "select_card_to_give"
		| "name_card"
		| "defuse_exploding_kitten"
		| "waiting_for_favor_card"
		| "waiting_for_play_or_not_nope_button"
		| "waiting_for_player_response";
	// the order of death
	order: number;
	time_limit: number;
	response_to_nope: boolean;
}

// need to export this so ts can infer it in the class, weird
export interface ActiveCardData {
	selector_player_id: Player["id"] | undefined;
	selected_player_id: Player["id"] | undefined;
	selected_card_name:
		| CardType
		| "two_of_a_kind"
		| "three_of_a_kind"
		| undefined;
}

export interface ActiveCardStack {
	player_id: Player["id"];
	card: Card[];
	status: "pending" | "resolved" | "canceled";
}

// data of the game inside the server
export interface ExplodingkittensGame {
	id: number;
	Players: Player[];
	deck: Card[];
	discard: Card[];
	status: "waiting" | "start" | "ongoing" | "ended";
	// handle the current active card (attack, favor, 2 of kind, 3 of kind)
	// store the active card stack if a nope is played, need to replace active_card_data  with active_card_stack
	active_card_data: ActiveCardData;
	active_card_stack: ActiveCardStack[];
	idCounter: number; // id used to give to cards
	turnOrder: number[];
	currentTurnIndex: number;
	/** Set when a player drew an Exploding Kitten and is resolving defuse/explode */
	pendingExplodingKittenPlayerId?: Player["id"];
}

export interface PlayerClient
	extends Omit<Player, "hand" | "order" | "response_to_nope"> {
	hand_count: number;
}

export interface ExplodingkittensGameClient
	extends Pick<
		ExplodingkittensGame,
		"status" | "currentTurnIndex" | "turnOrder" | "discard"
	> {
	player: Player;
	opponents: PlayerClient[];
	deck: number;
}

// CARD ASSETS
export const CARDS_ASSETS: Record<CardType, Omit<Card, "id">> = {
	"exploding-kitten": {
		name: "exploding-kitten",
		asset:
			"https://explodi.ng/images/cards/exploding-kitten/artworks/Exploding-Kitten-House-Grenade.jpg",
		description: "",
	},
	defuse: {
		name: "defuse",
		asset:
			"https://explodi.ng/images/cards/defuse/artworks/Defuse-Via-3AM-Flatulence.jpg",
		description: "",
	},
	skip: {
		name: "skip",
		asset:
			"https://explodi.ng/images/cards/skip/artworks/Skip-Commandeer-a-Bunnyraptor.jpg",
		description: "",
	},
	attack: {
		name: "attack",
		asset:
			"https://explodi.ng/images/cards/attack-2x/artworks/Attack-Bear-o-Dactyl.jpg",
		description: "",
	},
	shuffle: {
		name: "shuffle",
		asset:
			"https://explodi.ng/images/cards/shuffle/artworks/Shuffle-A-Kraken-Emerges-and-Hes-Super-Upset.jpg",
		description: "",
	},
	"see-future": {
		name: "see-future",
		asset:
			"https://explodi.ng/images/cards/see-the-future-3x/artworks/See-the-Future-Ask-the-All-Seeing-Goat-Wizard.jpg",
		description: "",
	},
	favor: {
		name: "favor",
		asset:
			"https://explodi.ng/images/cards/favor/artworks/Favor-Fall-So-Deeply-in-Love.jpg",
		description: "",
	},
	nope: {
		name: "nope",
		asset:
			"https://explodi.ng/images/cards/nope/artworks/Nope-a-Nope-Ninja.jpg",
		description: "",
	},
	"cat-tacocat": {
		name: "cat-tacocat",
		asset: "https://explodi.ng/images/cards/cat-card/artworks/Tacocat.jpg",
		description: "",
	},
	"cat-hairy": {
		name: "cat-hairy",
		asset:
			"https://explodi.ng/images/cards/cat-card/artworks/Hairy-Potato-Cat.jpg",
		description: "",
	},
	"cat-cattermelon": {
		name: "cat-cattermelon",
		asset: "https://explodi.ng/images/cards/cat-card/artworks/Cattermelon.jpg",
		description: "",
	},
	"cat-rainbow": {
		name: "cat-rainbow",
		asset:
			"https://explodi.ng/images/cards/cat-card/artworks/Rainbow-Ralphing-Cat.jpg",
		description: "",
	},
	"cat-beard": {
		name: "cat-beard",
		asset: "https://explodi.ng/images/cards/cat-card/artworks/Beard-Cat.jpg",
		description: "",
	},
	"card-back": {
		name: "card-back",
		asset:
			"https://x.boardgamearena.net/data/themereleases/current/games/explodingkittens/250114-0856/img/exploding-kittens-base-back.jpg",
		description: "",
	},
};

export type MakeMove =
	| {
			action: "play_card";
			selected_card: Card["id"][];
	  }
	| {
			action: "end_turn";
	  }
	| {
			action: "play_card";
			selected_card: Card["id"][];
			selected_player_id?: Player["id"]; // For favor, 2-of-kind, 3-of-kind
			selected_card_name?: CardType; // For 3-of-kind: which card to request
			selected_card_id?: number; // For favor: which card target gives you
	  }
	| { action: "play_nope"; card_id: number } // Out-of-turn Nope
	| { action: "refuse_to_play_nope"; player_id: number } // Out-of-turn Nope
	| { action: "defuse"; placement: number } // Where to put EK
	| { action: "ek_explode" } // Player has no defuse, eliminate
	| { action: "select_card_to_give"; card_id: number } // Target's response to Favor
	| { action: "name_card"; selected_card_name: CardType }; // 3-of-a-kind: name a card to steal
