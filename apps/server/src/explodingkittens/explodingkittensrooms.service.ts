import {
	Card,
	CARDS_ASSETS,
	CardType,
	ExplodingkittensGame,
	ExplodingkittensGameClient,
	MakeMove,
	Player,
} from "@ft_transcendence/shared";
import {
	DecorateAcknowledgementsWithMultipleResponses,
	DefaultEventsMap,
} from "node_modules/socket.io/dist/typed-events";
import { RemoteSocket } from "socket.io";
import { DeckServiceService } from "./services/deck-service.service";
import { TurnService } from "./services/turn.service";
import { PlayerAdapter } from "./services/player.adapter";
import { PlayerAction } from "./services/playeraction";
import { CardValidator } from "./services/cardvalidator";
import { CardEffectHandler } from "./services/card-effect";
import { NopeManager } from "./services/nope-manager";
import { GameRuleValidator } from "./services/game-rule-validator";

// class that handle the game logic of each room, and store the game data

export const DEFAULT_EK_TURN_MS = 0.5 * 1000 * 60;

export type TickTurnResult = {
	countdownUpdate: {
		id: number;
		name: string;
		time_limit: number;
		isAlive: boolean;
	}[];
	gameEnded: boolean;
	nopeTimerRefuseResult?: unknown;
};

export class ExplodingkittensroomsService {
	private game: ExplodingkittensGame;

	private readonly timelimit: number;
	private readonly turnService: TurnService;
	private readonly playerAdapter: PlayerAdapter;
	private readonly playerAction: PlayerAction;
	private readonly cardValidator: CardValidator;
	private readonly cardEffect: CardEffectHandler;
	private readonly nopeManager: NopeManager;
	private readonly gameRuleValidator: GameRuleValidator;
	private pendingDeathEvents: { playerId: number; reason: string }[] = [];

	constructor(
		roomId: ExplodingkittensGame["id"],
		players: (Pick<Player, "id" | "name"> & { profilePic?: string })[],
	) {
		this.timelimit = DEFAULT_EK_TURN_MS;
		this.playerAdapter = new PlayerAdapter();
		const players_data = players.map((p) =>
			this.playerAdapter.initPlayerData(p, this.timelimit),
		);
		this.game = {
			id: roomId,
			Players: players_data,
			deck: [],
			discard: [],
			status: "waiting",
			active_card_data: {
				selector_player_id: undefined,
				selected_player_id: undefined,
				selected_card_name: undefined,
			},
			idCounter: 0,
			turnOrder: [],
			active_card_stack: [],
			currentTurnIndex: 0,
		};
		this.turnService = new TurnService(this.game);
		this.playerAction = new PlayerAction(this.game);
		this.cardValidator = new CardValidator();
		this.cardEffect = new CardEffectHandler(
			this.game,
			this.playerAction,
			this.turnService,
		);
		this.nopeManager = new NopeManager(
			this.game,
			this.playerAction,
			this.cardEffect,
		);
		this.gameRuleValidator = new GameRuleValidator(this);
		this.turnService.determinePlayOrder();
	}

	public getActiveCardData() {
		return this.game.active_card_data;
	}

	// function to start the game
	public loadGameAssets() {
		const game = this.game;
		const playerCount = game.Players.length;
		if (playerCount <= 1 || playerCount > 5)
			throw new Error("Wrong number of players");
		const deckService = new DeckServiceService(game.Players.length);
		deckService.buildDeck();
		game.deck = deckService.getDeck();
		const deckLength = game.deck.length;
		game.Players = this.giveDefuseCards(game.Players, deckLength + playerCount);
		game.Players = this.dealInitialCards(game.deck, game.Players);
		deckService.insertExplodingKittens(deckLength);
		game.deck = deckService.getDeck();
		this.turnService.setCurrentPlayerTurn();
		game.status = "ongoing";
	}

	public getPlayerStatus(playerId: Player["id"]) {
		return this.playerAction.getPlayerStatus(playerId);
	}

	private sortPlayersByTurn(clientId: Player["id"]) {
		const sorted_players = this.game.turnOrder
			.filter((p) => p !== clientId)
			.map((pid) => this.game.Players.find((p) => pid === p.id))
			.filter((p) => p !== undefined);
		return sorted_players;
	}

	public getGameData(clientId: Player["id"]) {
		const game = this.game;
		if (game.Players.length <= 0) throw new Error("Not enough players");
		if (game.status === "waiting") {
			return this.getGameDataWaiting(clientId);
		}
		const sorted_players = this.sortPlayersByTurn(clientId);

		const gameDataClient: ExplodingkittensGameClient = {
			status: game.status,
			deck: this.game.deck.length,
			discard: this.game.discard,
			player: this.game.Players.find((p) => p.id === clientId)!,
			opponents: sorted_players.map((player) => {
				return this.playerAdapter.playerToOpponents(
					player,
					this.turnService.isPlayerTurn(player.id),
				);
			}),
			// opponents: this.game.Players.filter((p) => p.id !== clientId).map(
			// 	(player) => {
			// 		return this.playerAdapter.playerToOpponents(
			// 			player,
			// 			this.turnService.isPlayerTurn(player.id),
			// 		);
			// 	},
			// ),
			currentTurnIndex: game.currentTurnIndex,
			turnOrder: game.turnOrder,
		};
		gameDataClient.player = {
			...gameDataClient.player,
			status: this.getPlayerStatus(clientId),
			isTurn: game.turnOrder[game.currentTurnIndex] === clientId,
		};
		return gameDataClient;
	}

	private getGameDataWaiting(
		clientId: Player["id"],
	): ExplodingkittensGameClient {
		const player = this.game.Players.find((p) => p.id === clientId)!;
		return {
			status: "waiting",
			currentTurnIndex: 0,
			turnOrder: [],
			deck: 0,
			discard: [],
			player: { ...player, isTurn: false, status: "waiting" },
			opponents: this.game.Players.filter((p) => p.id !== clientId).map(
				(player) => {
					return this.playerAdapter.playerToOpponents(
						player,
						this.turnService.isPlayerTurn(player.id),
					);
				},
			),
		};
	}

	public getRoomPlayers() {
		return this.game.Players;
	}

	private giveDefuseCards(players: Player[], idCounter: number): Player[] {
		return players.map((p) => ({
			...p,
			hand: [{ id: idCounter++, ...CARDS_ASSETS.defuse }],
		}));
	}

	private dealInitialCards(deck: Card[], players: Player[]): Player[] {
		for (let round = 0; round < 4; round++) {
			players.forEach((player) => {
				const card = deck.shift();
				if (card) player.hand.push(card);
			});
		}
		return players;
	}

	public nextTurn(
		currentPlayerDrawCount: number = 1,
		nextPlayerDrawCount: number = 1,
	) {
		this.turnService.nextTurn(currentPlayerDrawCount, nextPlayerDrawCount);
		this.turnService.setCurrentPlayerTurn();
		this.playerAction.resetAllAlivePlayersTimeLimits(this.timelimit);
	}

	private isPlayerTurn(playerId: Player["id"]) {
		if (!this.playerAction.isPlayerInRoom(playerId)) {
			return;
		}
		return this.turnService.isPlayerTurn(playerId);
	}

	private drawCard(player: Pick<Player, "id" | "draw_count">) {
		const game = this.game;
		// the deck will never be empty
		for (let i = 0; i < player.draw_count; i++) {
			const card = game.deck.shift()!;
			const p1 = game.Players.find((p: Player) => {
				return p.id === player.id;
			});
			p1?.hand.push(card);
		}
	}

	private discardCards(player: Player, cards: Card[]) {
		// for (const card of cards) { // }
		cards.forEach((card) => {
			const idx = player.hand.findIndex((c) => c.id === card.id);
			if (idx !== -1) {
				const [removed] = player.hand.splice(idx, 1);
				this.game.discard.push(removed);
			}
		});
	}

	public clearActiveCardStack() {
		this.game.active_card_stack = [];
	}

	/** First alive, non-offline player after `playerId` in `turnOrder` (matches TurnService.nextTurn). */
	private getNextAlivePlayerAfterInTurnOrder(
		playerId: Player["id"],
	): Player | undefined {
		const order = this.game.turnOrder;
		const total = order.length;
		if (total === 0) {
			return undefined;
		}
		const idx = order.indexOf(playerId);
		if (idx === -1) {
			return undefined;
		}
		for (let step = 1; step <= total; step++) {
			const nextId = order[(idx + step) % total];
			const p = this.game.Players.find((x) => x.id === nextId);
			if (p?.isAlive && p.status !== "offline" && p.status !== "dead") {
				return p;
			}
		}
		return undefined;
	}

	private mapPlayedCardsToDisplayName(cards: Card[]): string {
		if (cards.length === 2) {
			return "2 of kind";
		}
		if (cards.length === 3) {
			return "3 of kind";
		}
		const name = cards[0].name;
		switch (name) {
			case "skip":
				return "skip";
			case "nope":
				return "nope";
			case "see-future":
				return "see the future";
			case "attack":
				return "attack";
			case "favor":
				return "favor";
			case "shuffle":
				return "shuffle";
			default:
				return name;
		}
	}

	public getWaitingForNopeButtonPayload(): {
		playedByName: string;
		cardName: string;
		attackedPlayerName?: string;
	} | null {
		const stack = this.game.active_card_stack;
		if (stack.length === 0) {
			return null;
		}
		const bottom = stack[0];
		const playedBy = this.game.Players.find((p) => p.id === bottom.player_id);
		const playedByName = playedBy?.name ?? "";
		const cardName = this.mapPlayedCardsToDisplayName(bottom.card);
		if (cardName === "attack") {
			const victim = this.getNextAlivePlayerAfterInTurnOrder(bottom.player_id);
			if (victim != null) {
				return {
					playedByName,
					cardName,
					attackedPlayerName: victim.name,
				};
			}
		}
		return { playedByName, cardName };
	}

	public selectPlayer(
		attackerPlayerId: Player["id"],
		attackedPlayerId: Player["id"],
	) {
		const attacker = this.game.Players.find((p) => p.id === attackerPlayerId);
		const attacked = this.game.Players.find((p) => p.id === attackedPlayerId);
		const valdeSelectAction = this.gameRuleValidator.isValidSelectMove(
			attacker,
			attacked,
		);
		if (valdeSelectAction.type === "error") {
			return { error: valdeSelectAction.message };
		}
		// biome-ignore lint/style/noNonNullAssertion: those won't be null
		return this.cardEffect.selectPlayer(attacker!, attacked!);
	}

	public getOtherPlayersInTheRoom(playerId: Player["id"]) {
		// get other players in the room except the player itself
		return this.playerAction.getOtherPlayersInTheRoom(playerId);
	}

	/**
	 * Opponents valid for the select-player UI. Favor excludes empty hands.
	 */
	public getSelectPlayerTargets(
		playerId: Player["id"],
		action: "favor" | "two_of_a_kind" | "three_of_a_kind",
	) {
		const others = this.getOtherPlayersInTheRoom(playerId);
		if (action === "favor") {
			return others.filter((p) => p.hand.length > 0);
		}
		return others;
	}

	/** No opponent had a card to give; end favor selection and return to normal flow. */
	public resolveFavorWithNoEligibleTargets(requesterId: Player["id"]) {
		this.game.active_card_data = {
			selector_player_id: undefined,
			selected_player_id: undefined,
			selected_card_name: undefined,
		};
		this.playerAction.resetStatusesAfterInteraction(requesterId);
	}

	/** Alive and not eliminated by timeout / disconnect (spectate-only otherwise). */
	public canPlayerTakeAction(playerId: Player["id"]) {
		return this.playerAction.isPlayerAlive(playerId);
	}

	public getCurrentPlayerWhoIsPLaying() {
		return this.playerAction.getCurrentPlayerWhoIsPlaying();
	}

	public handleRefuseToPlayNope(playerId: Player["id"]) {
		const player = this.game.Players.find((p) => playerId === p.id)!;
		return this.nopeManager.handleRefuseToPlayNope(player);
	}

	public handlePlayerNope(playerId: Player["id"]) {
		if (!this.nopeManager.handleValidateNope(playerId)) {
			return { error: "you cannot play nope card" };
		}
		const player = this.game.Players.find((p) => p.id === playerId)!;
		const card = this.game.Players.find((p) => p.id === playerId)!.hand.find(
			(c) => c.name === "nope",
		)!;
		////console.log('nopecard to discard:', card);
		this.discardCards(player, [card]);

		return this.nopeManager.handlePlayerNope(player.id, card);
	}

	public handleEndTurn(player: Player) {
		this.drawCard(player);
		this.clearActiveCardStack();
		// check if the player draw exploding kitten
		const draw_exploding_kitten =
			this.playerAction.playerDrawExplotionKittens(player);
		if (draw_exploding_kitten) {
			return this.cardEffect.handleDrawExplodingKittens(player);
		}
		this.turnService.nextTurn();
		this.turnService.setCurrentPlayerTurn();
		return true;
	}

	private handleCardsEffect(cards: Card[], player: Player) {
		const effect = this.cardEffect.handleCardsEffect(cards, player);
		//console.log("effect:", effect);
		if (effect && (effect.action === "skip" || effect.action === "attack")) {
			this.playerAction.resetAllAlivePlayersTimeLimits(this.timelimit);
		}
		return effect;
	}

	public resolveActiveCardStack():
		| { error: string }
		| {
				action: "resolved_active_card_stack";
				effect: unknown;
				originPlayerId: Player["id"];
		  }
		| { action: "action_canceled_by_nope" } {
		return this.nopeManager.resolveActiveCardStack();
	}

	private handleSelectCardToGive(
		move: Extract<MakeMove, { action: "select_card_to_give" }>,
		player: Player,
	) {
		if (this.game.active_card_data.selected_player_id !== player.id) {
			return { error: "it is not your turn to give a card" };
		}
		const cardId = move.card_id;
		if (cardId == null || typeof cardId !== "number") {
			return { error: "please select a valid card from your hand" };
		}
		const cards = this.cardValidator.resolveCardsFromHand(player, [cardId]);
		if (!cards) {
			return { error: "you cannot give a card you don't have" };
		}
		return this.cardEffect.handleSelectCardToGive(move, player, this.timelimit);
	}

	public hanlePlayerMovement(move: MakeMove, playerId: Player["id"]) {
		// TODO: need to implement those in this order:
		// 1 - shuffle (done)
		/// 1 - skip: player does not draw any card in their turn (done)
		// 1 - see the future: send 3 top cards (done)
		// attack (): player will skip draw phase and can selects another that must draw 2 cards (done)
		// 1 - favor: One player must give you a card of their choice.  (done, need to handle when player select a player that is not online)
		//  2 of a kind: player get one random card from a choosen player (done)
		// 3 of a kind: player name a card and get it (done)
		// handle explotion kittens draw and draw and defuse (done)
		// nope (done)
		// handle disconnect and reconnection (done)
		// update the ui of the game
		// add input validation
		// store the data inside db
		const player = this.game.Players.find((p) => p.id === playerId);
		if (!player) {
			return { error: "you are not in the room" };
		}
		console.log(`move: ${move.action}`);
		if (move.action === "select_card_to_give") {
			return this.handleSelectCardToGive(move, player);
		} else if (move.action === "defuse" || move.action === "ek_explode") {
			return this.handleExplodingKittenResolution(playerId, move);
		}

		if (!this.isPlayerTurn(player.id)) {
			return { error: "it is not your turn to play" };
		}

		if (
			this.playerAction.cannotPlayCard(move, player) ||
			this.playerAction.cannotEndTurn(move, player)
		) {
			return { error: "you cannot do this move right now" };
		}
		//console.log("end turn:", move);
		if (move.action === "play_card") {
			const cardIds: number[] = move.selected_card as number[];
			// resolve the cards from the hand
			const cards = this.cardValidator.resolveCardsFromHand(player!, cardIds);
			if (!cards) {
				return { error: "you cannot play card(s) you don't have" };
			}
			const error = this.cardValidator.handleValidateCards(move, player);
			console.log("error validate cards:", error);
			if (error) return error;
			// discard cards from hand into the discard
			////console.log('discarding cards:', cards);
			this.discardCards(player, cards);
			if (!this.nopeManager.canPlayNopeCard(player.id)) {
				// //console.log('active stack that cannot be noped:', this.game.active_card_stack.length)
				return this.handleCardsEffect(cards, player);
			}
			this.nopeManager.insertCardToActiveCardStack(cards, player.id);
			this.nopeManager.applyNopePhaseStatuses();

			return {
				action: "waiting_for_play_or_not_nope_button",
				cards: cards,
				playerId: player.id,
			};
		} else if (move.action === "end_turn") {
			this.playerAction.resetCanPlayNopeCard();
			return this.handleEndTurn(player);
		}
	}

	public playerHasNopeCard(playerId: Player["id"]) {
		return this.playerAction.canPlayerPlaysNope(playerId);
	}

	private handleExplodingKittenResolution(
		playerId: Player["id"],
		move: Extract<
			MakeMove,
			{ action: "defuse"; placement: number } | { action: "ek_explode" }
		>,
	) {
		const result = this.cardEffect.handleExplodingKittenResolution(
			playerId,
			move,
		);
		console.log("defuse:", result);
		if ("action" in result && result.action === "defuse") {
			const player = this.game.Players.find((p) => p.id === playerId)!;
			const defuseCard = player.hand.find((c) => c.name === "defuse")!;
			console.log("defuse:", defuseCard);
			this.discardCards(player, [defuseCard]);
		}
		return result;
	}

	public isGameEnded() {
		return this.playerAction.getAlivePlayersCount() <= 1;
	}

	// get the order of each player when the game, lower the better
	public getGameOrder() {
		return this.playerAction.getGameOrder();
	}

	public getPlayers() {
		return this.game.Players;
	}

	public setGameStatus(status: ExplodingkittensGame["status"]) {
		this.game.status = status;
	}

	private buildCountdownPayload(): Pick<
		Player,
		"id" | "name" | "time_limit" | "isAlive" | "profilePic"
	>[] {
		const sorted_players = this.sortPlayersByTurn(-1);
		return sorted_players.map((p) => ({
			id: p.id,
			name: p.name,
			time_limit: p.time_limit,
			isAlive: p.isAlive,
			profilePic: p.profilePic,
			hand_count: p.hand.length,
		}));
	}

	/**
	 * Advance timers by one second: during an active Nope stack, only eligible Nope players tick;
	 * otherwise the active turn / favor / defuse actor ticks.
	 */
	public tickTurnTimers(): TickTurnResult {
		let nopeTimerRefuseResult: unknown = undefined;

		if (this.game.status !== "ongoing") {
			return {
				countdownUpdate: this.buildCountdownPayload(),
				gameEnded: this.isGameEnded(),
				nopeTimerRefuseResult,
			};
		}

		if (this.nopeManager.isNopeStackActive()) {
			for (const p of this.game.Players) {
				if (!p.isAlive || p.status === "dead" || p.status === "offline") {
					continue;
				}
				if (this.playerHasNopeCard(p.id) && p.time_limit > 0) {
					p.time_limit -= 1000;
				}
			}

			let guard = 0;
			while (guard++ < 24 && this.nopeManager.isNopeStackActive()) {
				const expired = this.game.Players.filter(
					(p) => p.isAlive && this.playerHasNopeCard(p.id) && p.time_limit <= 0,
				);
				if (expired.length === 0) {
					break;
				}
				const pid = expired[0].id;
				const result = this.handleRefuseToPlayNope(pid);
				nopeTimerRefuseResult = result;
				if (this.isGameEnded()) {
					return {
						countdownUpdate: this.buildCountdownPayload(),
						gameEnded: true,
						nopeTimerRefuseResult,
					};
				}
				if (result != null && typeof result === "object" && "error" in result) {
					break;
				}
				if (!this.nopeManager.isNopeStackActive()) {
					break;
				}
				if (
					result != null &&
					typeof result === "object" &&
					"action" in result &&
					(result as { action: string }).action ===
						"waiting_for_play_or_not_nope_button"
				) {
					this.nopeManager.applyNopePhaseStatuses();
					break;
				}
			}
		} else {
			const current_player = this.game.Players.find((p) => p.isTurn);
			if (!current_player) {
				return {
					countdownUpdate: this.buildCountdownPayload(),
					gameEnded: this.isGameEnded(),
					nopeTimerRefuseResult,
				};
			}
			let current_player_turn = current_player;

			if (current_player.status === "waiting_for_favor_card") {
				const giver = this.game.Players.find(
					(p) => p.status === "select_card_to_give",
				);
				if (giver) {
					current_player_turn = giver;
				}
				if (current_player_turn.time_limit === 0) {
					const [random_card] = current_player_turn.hand.splice(
						Math.floor(Math.random() * current_player_turn.hand.length),
						1,
					);
					this.setPlayerStatus(current_player_turn.id, "playing");
					current_player.hand.push(random_card);
					current_player.status = "playing";
				}
			} else if (current_player.status === "defuse_exploding_kitten") {
				if (current_player.time_limit === 0) {
					const defuse_card = current_player.hand.find(
						(c) => c.name === "defuse",
					)!;
					this.discardCards(current_player, [defuse_card]);
					const explodingkittens_card = current_player.hand.find(
						(c) => c.name === "exploding-kitten",
					)!;
					current_player.hand = current_player.hand.filter(
						(c) => c.name !== "exploding-kitten",
					);
					const placement = Math.floor(
						Math.random() * (this.game.deck.length + 1),
					);
					this.game.deck.splice(placement, 0, explodingkittens_card);
					this.game.pendingExplodingKittenPlayerId = undefined;
				}
			}

			if (current_player_turn.time_limit <= 0) {
				this.setPlayerStatus(current_player_turn.id, "offline");
				this.setPlayerAsDead(current_player_turn.id);
				if (!this.isGameEnded()) {
					this.turnService.nextTurn();
					this.turnService.setCurrentPlayerTurn();
					// this.turnService.nextTurn(this.game);
				}
			} else {
				current_player_turn.time_limit -= 1000;
			}
		}

		return {
			countdownUpdate: this.buildCountdownPayload(),
			gameEnded: this.isGameEnded(),
			nopeTimerRefuseResult,
		};
	}

	public setPlayerStatus(playerId: Player["id"], status: Player["status"]) {
		const player = this.game.Players.find((p) => p.id === playerId)!;
		this.playerAction.setPlayerStatus(player, status);
	}

	public setPlayerAsDead(playerId: Player["id"]) {
		const player = this.game.Players.find((p) => p.id === playerId)!;
		if (!player) return;
		this.playerAction.setPlayerAsDead(player);
	}

	public getValidCardNames(): CardType[] {
		return [
			"defuse",
			"skip",
			"attack",
			"shuffle",
			"see-future",
			"favor",
			"nope",
			"cat-tacocat",
			"cat-hairy",
			"cat-cattermelon",
			"cat-rainbow",
			"cat-beard",
		];
	}

	public getPendingExplodingKittenCard(playerId: Player["id"]): Card | null {
		if (this.game.pendingExplodingKittenPlayerId !== playerId) return null;
		const player = this.game.Players.find((p) => p.id === playerId);
		if (!player) return null;
		return player.hand.find((c) => c.name === "exploding-kitten") ?? null;
	}

	public resolveNameCard(playerId: Player["id"], cardName: CardType) {
		const validCardNames = this.getValidCardNames();
		return this.cardEffect.resolveNameCard(playerId, cardName, validCardNames);
	}

	public setFvorPlayerStatus(
		requesterPlayerId: Player["id"],
		selectedPlayerId: Player["id"],
	) {
		this.setPlayerStatus(requesterPlayerId, "waiting_for_favor_card");
		this.setPlayerStatus(selectedPlayerId, "select_card_to_give");
	}

	async waitForAllPLayerToJoin(
		socketsInRoom: RemoteSocket<
			DecorateAcknowledgementsWithMultipleResponses<DefaultEventsMap>,
			any
		>[],
		expectedPlayerIds: number[],
	) {
		const connectedUserIds = new Set(
			socketsInRoom
				.map((s) => {
					const d = (s as unknown as { data?: { user?: { id: unknown } } })
						.data;
					const id = d?.user?.id;
					return typeof id === "number" ? id : Number(id);
				})
				.filter((id) => !Number.isNaN(id)),
		);
		return (
			expectedPlayerIds.length > 0 &&
			expectedPlayerIds.every((id) => connectedUserIds.has(id))
		);
	}
	getDatastack() {
		return this.game.active_card_stack;
	}

	getPlayerTime(playerId: Player["id"]) {
		return this.playerAction.getPlayerTime(playerId);
	}

	getPlayer(playerId: Player["id"]) {
		return this.game.Players.find((p) => p.id === playerId);
	}

	public pullPendingDeathEvents(): { playerId: number; reason: string }[] {
		const out = this.pendingDeathEvents;
		this.pendingDeathEvents = [];
		return out;
	}
}
