import { Card, CARDS_ASSETS, CardType, ExplodingkittensGame, ExplodingkittensGameClient, MakeMove, Player } from '@ft_transcendence/shared';
import { DecorateAcknowledgementsWithMultipleResponses, DefaultEventsMap } from 'node_modules/socket.io/dist/typed-events';
import { RemoteSocket } from 'socket.io';

// class that handle the game logic of each room, and store the game data

export const DEFAULT_EK_TURN_MS = 30_000;

export type ExplodingKittensRoomCtorOptions = {
    turnTimeLimitMs?: number;
};

export type TickTurnResult = {
    countdownUpdate: { id: number; name: string; time_limit: number; isAlive: boolean }[];
    gameEnded: boolean;
    /** Set when a Nope response timer expired and refuse was applied (gateway mirrors refusePlayNope) */
    nopeTimerRefuseResult?: unknown;
};

// TODO:
/* 
- handle disconnect player from the game, when a player select a player that disconnect before the action is resolved for 
action (favor, 3 of kind) the game should give random card to the player that select the disconnected player
*/

export class ExplodingkittensroomsService {
    private game: ExplodingkittensGame;
    private readonly timelimit: number;
    private pendingDeathEvents: { playerId: number; reason: string }[] = [];

     private initPlayerData(player: Pick<Player, 'id' | 'name'>): Player {
        return { ...player, 
            hand: [], 
            isAlive: true, 
            draw_count: 1, 
            status: 'waiting', 
            order: 0, 
            isTurn: false, 
            time_limit: this.timelimit, 
            response_to_nope: false 
        };
    }

    private resetPlayerTimeLimit(player: Player)
    {
        player.time_limit = this.timelimit;
    }

    private resetAllAlivePlayersTimeLimits()
    {
        this.game.Players.forEach((p) => {
            if (p.isAlive) {
                this.resetPlayerTimeLimit(p);
            }
        });
    }

    constructor(
        roomId: ExplodingkittensGame['id'],
        players: Pick<Player, 'id' | 'name'>[],
        options?: ExplodingKittensRoomCtorOptions,
    )
    {
        this.timelimit = options?.turnTimeLimitMs ?? DEFAULT_EK_TURN_MS;
        const players_data = players.map((p) => this.initPlayerData(p));
        this.game = {
            id: roomId,
            Players: players_data,
            deck: [],
            discard: [],
            status: 'waiting',
            active_card_data: {
                selector_player_id: undefined, 
                selected_player_id: undefined, 
                selected_card_name: undefined},
            idCounter: 0,
            turnOrder: [],
            active_card_stack: [],
            currentTurnIndex: 0,
        };
    }

    public getActiveCardData()
    {
        return this.game.active_card_data;
    }

    // function to start the game
    public loadGameAssets() 
    {
        const game = this.game;
        if (game.Players.length <= 0) throw new Error('Not enough players');
        game.deck = this.buildDeck();
        game.deck = this.shuffle(game.deck);
        game.Players = this.giveDefuseCards(game.Players, game.idCounter);
        game.Players = this.dealInitialCards(game.deck, game.Players);
        game.deck = this.insertExplodingKittens(game.deck, game.deck.length);
        this.determinePlayOrder(game);
        this.setCurrentPlayer(game);
        game.status = 'ongoing';
    }

    public getPlayerStatus(playerId: Player['id'])
    {
        const player = this.game.Players.find((p) => p.id === playerId)!;
        return player.status;
    }

    public getGameData(clientId: Player['id'])
    {
        const game = this.game;
        if (game.Players.length <= 0) throw new Error('Not enough players');
        if (game.status === 'waiting') {
            return this.getGameDataWaiting(clientId);
        }
        // else if (game.status === 'ended')
        // {
        //     // return this.getGameDataEnded(clientId);
        // }
        const gameDataClient:ExplodingkittensGameClient = {
            status: game.status,
            deck: this.game.deck.length,
            discard: this.game.discard,
            player: this.game.Players.find((p) => p.id === clientId)!,
            opponents: this.game.Players
            .filter((p) => p.id !== clientId)
            .map((p)=>{
                return {
                    hand_count:p.hand.length,
                    id: p.id,
                    name: p.name,
                    isAlive: p.isAlive,
                    isTurn: game.turnOrder[game.currentTurnIndex] === p.id,
                    draw_count: p.draw_count,
                    status: this.getPlayerStatus(p.id),
                    time_limit: p.time_limit
                };
            }),
            currentTurnIndex: game.currentTurnIndex,
            turnOrder: game.turnOrder,
        }
        gameDataClient.player = {
            ...gameDataClient.player, 
            status: this.getPlayerStatus(clientId),
            isTurn: game.turnOrder[game.currentTurnIndex] === clientId,
        }
        return gameDataClient;
    }

    private getGameDataWaiting(clientId: Player['id']): ExplodingkittensGameClient {
        const player = this.game.Players.find((p) => p.id === clientId)!;
        return {
            status: 'waiting',
            currentTurnIndex: 0,
            turnOrder: [],
            deck: 0,
            discard: [],
            player: { ...player, isTurn: false, status: 'waiting' },
            opponents: this.game.Players
                .filter((p) => p.id !== clientId)
                .map((p) => ({
                    hand_count: 0,
                    id: p.id,
                    name: p.name,
                    isAlive: p.isAlive,
                    isTurn: false,
                    draw_count: p.draw_count,
                    status: 'waiting' as const,
                    time_limit: p.time_limit
                })),
        };
    }

    public getRoomPlayers()
    {
        return this.game.Players;
    }

    public isPlayerInRoom(playerId: Player['id'])
    {
        return this.game.Players.some((p)=> p.id === playerId) ;
    }

    private shuffle(cards: Card[]): Card[] {
        for (let i = cards.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [cards[i], cards[j]] = [cards[j], cards[i]];
        }
        return cards;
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

    private insertExplodingKittens(deck: Card[], idCounter: number): Card[] {
        // TODO: remove this
        // const count = 20;
        const count = this.game.Players.length - 1;
        for (let i = 0; i < count; i++) {
        const index = Math.floor(Math.random() * deck.length);
        deck.splice(index, 0, { id: idCounter++, ...CARDS_ASSETS['exploding-kitten'] });
        }
        return deck;
    }

    private determinePlayOrder(game: ExplodingkittensGame) {
        game.turnOrder = [...game.Players].sort(() => Math.random() - 0.5).map((p) => p.id);
        game.currentTurnIndex = 0;
    }

    private setCurrentPlayer(game: ExplodingkittensGame) {
        ////console.log("setCurrentPlayer: game.turnOrder:", );
        game.Players = game.Players.map((p) => ({
            ...p,
            isTurn: p.id === game.turnOrder[game.currentTurnIndex],
            status: p.id === game.turnOrder[game.currentTurnIndex] ? 'thinking' : 'waiting',
        }));
    }

    private buildDeck(): Card[] {
        const deck: Card[] = [];
        const add = (name: CardType, count: number) => {
            for (let i = 0; i < count; i++) deck.push({ id: deck.length, ...CARDS_ASSETS[name] });
        };
        add('defuse', 6);
        add('attack', 4);
        add('skip', 4);
        add('favor', 4);
        add('shuffle', 4);
        add('see-future', 5);
        add('nope', 5);
        add('cat-beard', 4);
        add('cat-hairy', 4);
        add('cat-cattermelon', 4);
        add('cat-rainbow', 4);
        add('cat-tacocat', 4);
        return deck;
    }

    public nextTurn(currentPlayerDrawCount: number = 1, nextPlayerDrawCount: number = 1) {
        const game = this.game;
        const totalPlayers = game.turnOrder.length;
        const currentPlayerId = game.turnOrder[game.currentTurnIndex];
        const currentPlayer = game.Players.find((p) => p.id === currentPlayerId);
        if (currentPlayer?.draw_count != null)
        {
            currentPlayer.draw_count = currentPlayerDrawCount;
            currentPlayer.time_limit = this.timelimit;
        }
        do {
            game.currentTurnIndex = (game.currentTurnIndex + 1) % totalPlayers;
            const nextPlayerId = game.turnOrder[game.currentTurnIndex];
            const nextPlayer = game.Players.find((p) => p.id === nextPlayerId);
            if (nextPlayer?.isAlive) 
            {
                nextPlayer.draw_count = nextPlayerDrawCount;
                break;
            }
            game.currentTurnIndex += 1;
        } while (true);
        this.setCurrentPlayer(game);
        this.resetAllAlivePlayersTimeLimits();
    }

    // -------------------------------
    // Game management
    // -------------------------------
    private isPlayerTurn(playerId: Player['id'])
    {

        if (!this.isPlayerInRoom(playerId))
        {
            return ;
        }
        ////console.log("is player turn:", this.game.turnOrder[this.game.currentTurnIndex] === playerId);
        return this.game.turnOrder[this.game.currentTurnIndex] === playerId;
    }

    private drawCard(player: Pick<Player, 'id' | 'draw_count'>,)
    {
        const game = this.game;
        // this won't be empty
        for (let i=0; i < player.draw_count; i++)
        {
            // the deck will never be empty
            const card = game.deck.shift()!;
            const p1 = game.Players.find((p:Player) => {
                return p.id === player.id
            });
            p1?.hand.push(card);
        }
    }

    private validatePlayedCards(player: Player, selectedCards: Card[],) {
        // Must play 1–3 cards
        // ////console.log("validate played cards", selectedCards);
        if (selectedCards.length < 1 || selectedCards.length > 3) {
            return {error: "you must select 1 to 3 cards"};
        }
        // All cards must be the same type
        const cardName = selectedCards[0].name;
        if (!selectedCards.every((c) => c.name === cardName)) {
            return {error: "All cards must be the same type"};
        }

        if (selectedCards.length === 1)
        {
            if (selectedCards[0].name.includes('cat')) return {error:'you cannot select one of this card'};
            else if (selectedCards[0].name === "nope" ) return {error: "you cannot select nope card"};
            else if (selectedCards[0].name === "defuse") return {error: "you cannot select defuse card"};
            else if (selectedCards[0].name === "exploding-kitten") return {error: "you cannot select exploding kitten card"};
        }
        // Count how many of that card the player has
        const ownedCount = player.hand.filter( (c) => c.name === cardName,).length;

        return ownedCount >= selectedCards.length;
    }

    // player can skip it turn
    private skipTurn( player: Player)
    {
        const game = this.game;
        let currentPlayer = game.Players.find((p) =>{
        return p.id === player.id
        });
        if (currentPlayer?.draw_count != null)
        {
            currentPlayer.draw_count = 0;
        }
        this.nextTurn();
    }

    private seeTheFuture()
    {
        //  see the future: see the 3 top cards from the deck
        return this.game.deck.slice(0, 3);
    }

    private attack_player(attackerId: Player['id'])
    {
        // the attacker skip its turn and does not draw a card and the next player draw 2 cards
        const attacker = this.game.Players.find((p) => p.id === attackerId);
        const game = this.game;
        this.nextTurn(0, 2);
        attacker!.draw_count = 0;
    }

    private resolveCardsFromHand(player: Player, ids: number[]): Card[] | null {
        const resolved: Card[] = [];
        for (const id of ids) {
            ////console.log("id:", typeof id, typeof  player.hand[0].id);
            const card = player.hand.find((c) => c.id === id);
            if (!card)
            {
                return null;
            }
            resolved.push(card);
        }
        return resolved;
    }

    private discardCards(player: Player, cards: Card[])
    {
        // for (const card of cards) { // }
        cards.forEach((card) => {
            const idx = player.hand.findIndex((c) => c.id === card.id);
            if (cards[0].name === 'nope') {
                //console.log('discarding card:', card.name, 'idx:', idx);
            }
            if (idx !== -1) {
                const [removed] = player.hand.splice(idx, 1);
                this.game.discard.push(removed);
            }
        });
    }

    private handleOneCardEffect(card: Card, player: Player)
    {
        if (card.name === "skip")
        {
            this.skipTurn(player);
            return {action: "skip"};
        }
        else if (card.name === "see-future")
        {
            return {action: "see_future", cards: this.seeTheFuture()};
        }
        else if (card.name === "shuffle")
        {
            this.shuffle(this.game.deck);
            return {action: "shuffle"};
        }
        else if (card.name === "attack")
        {
            return this.attack_player(player.id);
        }
        else if (card.name === "favor")
        {
            this.game.active_card_data = {selector_player_id: player.id, selected_player_id: undefined, selected_card_name: card.name};
            this.setPlayerStatus(player.id, 'select_player');
            ////console.log('handleOneCardEffect: favor card:', card.name, 'playerId:', player.id, 'status:', player.status)
            return {action: "favor"};
        }
        
    }

    private resetStatusesAfterInteraction(requesterPlayerId: Player['id']) {
        this.game.Players.forEach((p) => {
            if (p.id === requesterPlayerId) {
                p.status = 'thinking';
            } else if (p.isAlive) {
                p.status = 'waiting';
            }
        });
    }

    private hanldeGiveFavorCard(player: Player, selectedCardId: Card['id']) 
    {
        // TODO: handle protection: check if the player is the selector player and see if the selected card is the same as the active card
        const requesterPlayer = this.game.Players.find((p) => p.id === this.game.active_card_data.selector_player_id)!;
        const selectedCard = player?.hand.find((c) => c.id === selectedCardId)!;
        player.hand = player.hand.filter((c) => c.id !== selectedCardId);
        this.resetPlayerTimeLimit(requesterPlayer);
        //console.log('hanldeGiveFavorCard: requesterPlayer:', requesterPlayer.time_limit);
        // change the status of the players 
        this.setPlayerStatus(requesterPlayer.id, 'waiting');
        this.setPlayerStatus(player.id, 'playing');
        requesterPlayer.hand.push(selectedCard);
    }

    // nope card logic

    /** Bottom of stack is always the original play; only it should be resolved into a card effect. */
    private resetNopeWindowStatuses()
    {
        this.game.Players.forEach((p) => {
            if (p.status === 'waiting_for_play_or_not_nope_button' || p.status === 'waiting_for_player_response') {
                this.setPlayerStatus(p.id, p.isTurn ? 'thinking' : 'waiting');
            }
        });
    }

    /** While the Nope stack is active, players must respond or pass. */
    public isNopeStackActive(): boolean
    {
        return this.game.active_card_stack.length > 0;
    }

    public applyNopePhaseStatuses()
    {
        this.game.Players.forEach((p) => {
            if (!p.isAlive || p.status === 'dead' || p.status === 'offline') {
                return;
            }
            if (this.playerHasNopeCard(p.id)) {
                this.setPlayerStatus(p.id, 'waiting_for_play_or_not_nope_button');
            } else {
                this.setPlayerStatus(p.id, 'waiting_for_player_response');
            }
        });
    }

    // check if other players can play nope card
    private canPlayNopeCard(excludePlayerId?: Player['id'])
    {
        let players: Player[] = this.game.Players.filter((p) => !p.response_to_nope && p.isAlive);
        if (this.game.active_card_stack.length !== 0) 
        {
            const current_player  = this.game.active_card_stack[this.game.active_card_stack.length - 1].player_id;
            players = players.filter((p) => p.id !== current_player);
        }
        if (excludePlayerId != null) {
            players = players.filter((p) => p.id !== excludePlayerId);
        }
        return players.some((p) => p.hand.some((c) => c.name === 'nope'));
    }

    public clearActiveCardStack()
    {
        this.game.active_card_stack = [];
    }

    public playNopeCard()
    {
        for (let i = this.game.active_card_stack.length - 2; i >= 0; i--)
        {
            const currentCard = this.game.active_card_stack[i];
            const nextCard = this.game.active_card_stack[i + 1];
            currentCard.status = (nextCard.status === 'resolved') ? 'canceled' : 'resolved';
        }
    }

    // end nope card logic
    public insertCardToActiveCardStack(cards: Card[], playerId: Player['id'])
    {
        this.game.active_card_stack.push({
            player_id: playerId,
            card: cards,
            status: 'resolved',
        });
    }

    private handleMultipleCardsEffect(
        cards: Card[],
        player: Player,
        options?: { selected_player_id?: Player['id']; selected_card_name?: CardType }
    ) {
        if (cards.length === 2) {
            this.game.active_card_data = {
                selector_player_id: player.id,
                selected_player_id: undefined,
                selected_card_name: 'two_of_a_kind',
            };
            this.setPlayerStatus(player.id, 'select_player');
            return { action: 'two_of_a_kind' as const };
        }
        if (cards.length === 3 && options?.selected_player_id != null && options?.selected_card_name != null) {
            const target = this.game.Players.find((p) => p.id === options.selected_player_id);
            if (!target || !target.isAlive) {
                return { error: 'invalid target player' };
            }
            const cardIndex = target.hand.findIndex((c) => c.name === options.selected_card_name);
            let transferred = false;
            if (cardIndex !== -1) {
                const [transferredCard] = target.hand.splice(cardIndex, 1);
                player.hand.push(transferredCard);
                transferred = true;
            }
            this.game.active_card_data = {
                selector_player_id: undefined,
                selected_player_id: undefined,
                selected_card_name: undefined,
            };
            this.resetStatusesAfterInteraction(player.id);
            return { action: 'resolved_three_of_a_kind' as const, transferred };
        }
        return true;
    }

    private resolveTwoOfAKind(attacker: Player, attacked: Player) {
        if (attacked.hand.length === 0) {
            return { error: 'target player has no cards' as const };
        }
        const idx = Math.floor(Math.random() * attacked.hand.length);
        const [selectedCard] = attacked.hand.splice(idx, 1);
        attacker.hand.push(selectedCard);
        this.game.active_card_data = {
            selector_player_id: undefined,
            selected_player_id: undefined,
            selected_card_name: undefined,
        };
        this.resetStatusesAfterInteraction(attacker.id);
        return { action: 'resolved_two_of_a_kind' as const };
    }

    public selectPlayer(attackerPlayerId: Player['id'], attackedPlayerId: Player['id'])
    {
        const attacker = this.game.Players.find((p) => p.id === attackerPlayerId);
        if (!attacker) 
        {
            return {error: 'you are not in the room'};
        }
        const attacked = this.game.Players.find((p) => p.id === attackedPlayerId);
        if (!attacked)
        {
            return {error: 'the player you are trying to attack is not in the room'};
        }
        if (!this.isPlayerTurn(attacker.id)) 
        {
            return {error: 'it is not your turn to play'};
        }
        if (attacked.id === attacker.id)
        {
            return {error: 'you cannot attack yourself'};
        }
        if (this.game.active_card_data.selected_card_name === undefined)
        {
            return {error: 'no active card to select a player to active'};
        }
        if (this.game.active_card_data.selected_card_name === 'two_of_a_kind') {
            const result = this.resolveTwoOfAKind(attacker, attacked);
            if ('error' in result) return result;
            return result;
        }
        if (this.game.active_card_data.selected_card_name === 'three_of_a_kind') {
            attacker.status = 'name_card';
            this.game.active_card_data = {
                selector_player_id: attacker.id,
                selected_player_id: attacked.id,
                selected_card_name: 'three_of_a_kind',
            };
            return { action: 'name_card' as const };
        }
        this.game.active_card_data = {selector_player_id: attacker.id, selected_player_id: attacked.id, selected_card_name: this.game.active_card_data.selected_card_name};
    }

    public getOtherPlayersInTheRoom(playerId: Player['id'])
    {
        // get other players in the room except the player itself
        return this.game.Players.filter((p) => p.id !== playerId);
    }

    public isPlayerAlive(playerId: Player['id'])
    {
        const player = this.game.Players.find((p) => p.id === playerId);
        return player != null && player.isAlive;
    }

    /** Alive and not eliminated by timeout / disconnect (spectate-only otherwise). */
    public canPlayerTakeAction(playerId: Player['id'])
    {
        const player = this.game.Players.find((p) => p.id === playerId);
        if (!player) return false;
        return (
            player.isAlive &&
            player.status !== 'offline' &&
            player.status !== 'dead'
        );
    }

    public handleValidateNope(playerId: Player['id'])
    {
        const player = this.game.Players.find((p) => p.id === playerId);
        if (!player || !player.isAlive)
        {
            return false;
        }
        const cards = player.hand.find((c) => c.name === 'nope');
        if (!cards)
        {
            // console.log('player has no nope card');
            return false;
        }
        const card_stack =this.game.active_card_stack ;
        if (!card_stack.length )
        {
            // console.log('card stack is empty');
            return false;
        }
        const last_nope_player = card_stack[ card_stack.length - 1].player_id;
        const result =  (last_nope_player !== player.id && !player.response_to_nope);
        // console.log('here in nope:', result);
        return result;
    }

    public getCurrentPlayerWhoIsPLaying()
    {
        // console.log('active players:', this.game.Players );

        const currentPlayer = this.game.Players.find((p) => p.isTurn)!;
        return currentPlayer;
    }


    public handleRefuseToPlayNope(playerId: Player['id'])
    {
        if (!this.handleValidateNope(playerId))
        {
            return {error: 'you cannot play nope card'};
        }
        this.setPlayerStatus(playerId, 'waiting')
        this.setCanPlayNopeCard(playerId, true);
        if (!this.canPlayNopeCard())
        {
            const currentPlayer = this.game.Players.find((p) => p.isTurn)!;
            this.setPlayerStatus(currentPlayer.id, 'thinking');
            this.game.Players
            .filter((p) => !p.isTurn)!
            .forEach((p) => {
                this.setPlayerStatus(p.id, 'waiting');
            });
            this.resetNopeWindowStatuses();
            this.playNopeCard();
            const cards = this.game.active_card_stack.find((c) => c.status === 'resolved')!;
            const result = this.handleCardsEffect(cards.card, currentPlayer);
            this.clearActiveCardStack();
            this.resetCanPlayNopeCard();
            return result;
        }
        this.applyNopePhaseStatuses();
        return { action: 'waiting_for_play_or_not_nope_button' as const };
    }



    public handlePlayerNope(playerId: Player['id'])
    {
        if (!this.handleValidateNope(playerId))
        {
            return {error: 'you cannot play nope card'};
        }
        const player = this.game.Players.find((p) => p.id === playerId)!;
        const card = this.game.Players.find((p) => p.id === playerId)!.hand.find((c) => c.name === 'nope')!;
        
        //console.log('nopecard to discard:', card);
        this.discardCards(player, [card]);
        this.insertCardToActiveCardStack([card], playerId);
        this.playNopeCard();
        this.setCanPlayNopeCard(playerId, false);
        if (this.canPlayNopeCard())
        {
            this.applyNopePhaseStatuses();
            return { action: 'waiting_for_play_or_not_nope_button' };
        }
        return { action: 'resolved_nope_card'  };
    }


    public handleEndTurn(player: Player)
    {
        this.drawCard(player);
        this.clearActiveCardStack();
        // check if the player draw exploding kitten
        if (this.playerDrawExplotionKittens(player.hand))
        {
            const ekCard = player.hand.find((c) => c.name === 'exploding-kitten')!;
            if (player.hand.find((c) => c.name === 'defuse') === undefined)
            {
                const ekIndex = player.hand.findIndex((c) => c.name === 'exploding-kitten')!;
                const [removedEk] = player.hand.splice(ekIndex, 1);
                const randomIndex = Math.floor(Math.random() * (this.game.deck.length + 1));
                this.game.deck.splice(randomIndex, 0, removedEk);
                this.setPlayerAsDead(player.id, 'exploding_kitten');
                this.nextTurn();
            }
            else
            {
                this.setPlayerStatus(player.id, 'defuse_exploding_kitten');
                ////console.log('player status after defuse exploding kitten:', player.status);
            }
            this.game.pendingExplodingKittenPlayerId = player.id;
            // this.nextTurn();
            return { action: 'draw_exploding_kitten', card: ekCard };
        }
        this.nextTurn();
        // player.status = 'waiting';
        return true;
    }

    public handleValidateCards(move:Extract<MakeMove, { action: 'play_card' }>, player: Player)
    {
        const cardIds: number[] = move.selected_card as number[];
        // resolve the cards from the hand
        const cards = this.resolveCardsFromHand( player!, cardIds,);
        //////console.log("resolved cards:", cards);
        if (!cards)
        {
            return {error: "you cannot play card(s) you don't have"};
        }
        // Validate the selected cards
        const validateSelectedCards = this.validatePlayedCards(player!, cards);
        if (typeof validateSelectedCards !== "boolean") 
        {
            return validateSelectedCards.error;
        }
    }

    private handleCardsEffect(cards: Card[], player: Player)
    {
        if (cards.length === 1)
        {
            return this.handleOneCardEffect(cards[0], player);
        }
        else if (cards.length === 2) {
            return this.handleMultipleCardsEffect(cards, player!);
        }
        else if (cards.length === 3) {
            this.game.active_card_data = {
                selector_player_id: player.id,
                selected_player_id: undefined,
                selected_card_name: 'three_of_a_kind',
            };
            player.status = 'select_player';
            return { action: 'three_of_a_kind' as const };
        }
    }

    public setCanPlayNopeCard(playerId: Player['id'], canNegate: boolean)
    {
        const player = this.game.Players.find((p) => p.id === playerId)!;
        player.response_to_nope = canNegate;
    }

    public resetCanPlayNopeCard()
    {
        this.game.Players.forEach((p) => {
            this.setCanPlayNopeCard(p.id, false);
            // console.log('player status:', p.status);
        });
    }


    public resolveActiveCardStack():
        | { error: string }
        | { action: 'resolved_active_card_stack'; effect: unknown; originPlayerId: Player['id'] }
        | { action: 'action_canceled_by_nope' }
    {
        if (this.game.active_card_stack.length === 0) {
            return { error: 'no active card stack' };
        }
        const bottom = this.game.active_card_stack[0];
        this.resetNopeWindowStatuses();

        if (bottom.status === 'canceled') {
            this.clearActiveCardStack();
            this.resetCanPlayNopeCard();
            return { action: 'action_canceled_by_nope' };
        }
        if (bottom.status === 'resolved') {
            const player = this.game.Players.find((p) => p.id === bottom.player_id);
            if (!player) {
                this.clearActiveCardStack();
                this.resetCanPlayNopeCard();
                return { error: 'player not found' };
            }
            const effect = this.handleCardsEffect(bottom.card, player);
            this.clearActiveCardStack();
            this.resetCanPlayNopeCard();
            return { action: 'resolved_active_card_stack', effect, originPlayerId: bottom.player_id };
        }
        this.clearActiveCardStack();
        this.resetCanPlayNopeCard();
        return { error: 'invalid stack state' };
    }

    public hanlePlayerMovement(move:MakeMove,playerId: Player['id'])
    {
        // TODO: need to implement those in this order:
        // 1 - shuffle (done)
        /// 1 - skip: player does not draw any card in their turn (done)
        // 1 - see the future: send 3 top cards (done)
        // attack (): player will skip draw phase and can selects another that must draw 2 cards (done)
        // 1 - favor: One player must give you a card of their choice.  (done, need to handle when player select a player that is not online)
        //  2 of a kind: player get one random card from a choosen player (done)
        // 3 of a kind: player name a card and get it (done)
        // handle explotion kittens draw and draw and defuse (done)
        // nope (need to handle multiple nopes)
        // handle disconnect and reconnection and
        // update the ui of the game
        // add input validation
        // store the data inside db
        const player = this.game.Players.find((p) => p.id === playerId);
        
        if (move.action === "select_card_to_give" && this.game.active_card_data.selected_player_id === playerId)
        {
            const cardId = move.card_id;
            if (cardId == null || typeof cardId !== "number")
            {
                return {error: "please select a valid card from your hand"};
            }
            const cards = this.resolveCardsFromHand( player!, [cardId]);
            if (!cards)
            {
                return {error: "you cannot give a card you don't have"};
            }
            this.hanldeGiveFavorCard(player!, cardId);
            const requesterId = this.game.active_card_data.selector_player_id!;
            this.game.active_card_data = {
                selector_player_id: undefined,
                selected_player_id: undefined,
                selected_card_name: undefined,
            };
            this.resetStatusesAfterInteraction(requesterId);
            return { action: "resolved_favor_card" as const, requesterPlayerId: requesterId };
        }
        else if (move.action === "select_card_to_give" && this.game.active_card_data.selected_player_id !== playerId)
        {
            return {error: 'it is not your turn to give a card'};
        }
        else if (move.action === 'defuse' || move.action === 'ek_explode') {
            return this.handleExplodingKittenResolution(playerId, move as { action: 'defuse'; placement: number } | { action: 'ek_explode' });
        }
        if (!player) 
        {
            return {error: 'you are not in the room'};
        }
        // check if the move is a nope card
        // let play_nope_card = false;
        if (move.action === 'play_card' && move.selected_card.length === 1 )
        {
            const cardIds: number[] = move.selected_card as number[];
                // resolve the cards from the hand
            const cards = this.resolveCardsFromHand( player!, cardIds,);
            if (!cards)
            {
                return {error: "you cannot play card(s) you don't have"};
            }
            // return this.handlePlayerNope(playerId);
        }
        // ////console.log("move:", move.action === "end_turn" ? "end turn" : "play card");
        if (!this.isPlayerTurn(player.id)) 
        {
            return {error: 'it is not your turn to play'};
        }
        // check if the move is valid
        // ////console.log("player status:", player.status);
        
        if ((move.action === "play_card" && player.status !== "thinking") || (move.action === "end_turn" && player.status !== "thinking"))
        {
            return {error: 'you cannot do this move right now'};
        }
        if (move.action === "play_card")
        {
            const cardIds: number[] = move.selected_card as number[];
            // resolve the cards from the hand
            const cards = this.resolveCardsFromHand( player!, cardIds,);
            const error = this.handleValidateCards(move, player);
            if (error || !cards) return error;
            // discard cards from hand into the discard
            //console.log('discarding cards:', cards);
            this.discardCards(player, cards);
            if (!this.canPlayNopeCard(player.id))
            {
                // console.log('active stack that cannot be noped:', this.game.active_card_stack.length)
                return this.handleCardsEffect(cards, player);
            }
            this.insertCardToActiveCardStack(cards, player.id);

            this.applyNopePhaseStatuses();

            return { action: 'waiting_for_play_or_not_nope_button' , cards: cards, playerId: player.id};
        }
        else if (move.action === "end_turn")
        {
            this.resetCanPlayNopeCard();
            return this.handleEndTurn(player);
        }
    }

    public playerHasNopeCard(playerId: Player['id'])
    {
        let last_nope_owner = -1;
        if (this.game.active_card_stack.length )
        {
            last_nope_owner = this.game.active_card_stack[this.game.active_card_stack.length - 1].player_id;
            if (last_nope_owner === playerId)
            {
                return false;
            }
        }
        const player = this.game.Players.find((p) => p.id === playerId)!;
        if (!player.isAlive)
        {
            return false;
        }
        const hasNope = player.hand.some((c) => c.name === 'nope');
        return hasNope && !player.response_to_nope;
    }

    private playerDrawExplotionKittens(hand: Card[])
    {
        return hand.some((card) => card.name === "exploding-kitten");
    }

    private handleExplodingKittenResolution(
        playerId: Player['id'],
        move: { action: 'defuse'; placement:  number } | { action: 'ek_explode' },
    ): { error: string } | true {
        const game = this.game;
        const player = game.Players.find((p) => p.id === playerId);
        if (!player) return { error: 'you are not in the room' };
        if (game.pendingExplodingKittenPlayerId !== playerId) {
            return { error: 'you are not resolving an exploding kitten draw' };
        }
        const ekIndex = player.hand.findIndex((c) => c.name === 'exploding-kitten');
        if (ekIndex === -1) return { error: 'no exploding kitten in hand' };

        if (move.action === 'defuse') {
            const hasDefuse = player.hand.some((c) => c.name === 'defuse');
            if (!hasDefuse) return { error: 'you do not have a defuse card' };
            if (move.placement < 0 || move.placement > game.deck.length - 1) 
            {
                move.placement = 0;
            }
            const defuseCard = player.hand.find((c) => c.name === 'defuse')!;
            this.discardCards(player, [defuseCard]);
            const ekIdx = player.hand.findIndex((c) => c.name === 'exploding-kitten');
            const [removedEk] = player.hand.splice(ekIdx, 1);
            const placement = move.placement;
            game.deck.splice(placement, 0, removedEk);
            game.pendingExplodingKittenPlayerId = undefined;
            // this.drawCard(player);
            this.nextTurn();
            return true;
        }

        if (move.action === 'ek_explode') {
            const [removedEk] = player.hand.splice(ekIndex, 1);
            this.game.discard.push(removedEk);
            game.pendingExplodingKittenPlayerId = undefined;
            this.setPlayerAsDead(playerId, 'exploding_kitten');
            this.nextTurn();
            return true;
        }

        return { error: 'invalid move' };
    }

    public getPlayerHand(playerId: Player['id'])
    {
        const player = this.game.Players.find((p) => p.id === playerId);
        if (!player) return [];
        return player.hand;
    }
    public getAlivePlayersCount()
    {
        return this.game.Players.filter((p) => p.isAlive).length;
    }
    public isGameEnded()
    {
        return this.game.Players.filter((p) => p.isAlive ).length <= 1;
    }
    
    public getGameOrder()
    {
        return this.game.Players.map((p: Player) =>{
            return {
                id: p.id,
                name: p.name,
                order: p.order,
            }
        }).sort((a, b) => a.order - b.order);
    }

    public getPlayers()
    {
        return this.game.Players;
    }

    public setGameStatus(status: 'waiting' | 'ongoing' | 'ended')
    {
        this.game.status = status;
    }

    public getPlayerTimeLimit(playerId: Player['id'])
    {
        const player = this.game.Players.find((p) => p.id === playerId)!;
        if (!player) return null;
        return player.time_limit;
    }

    private buildCountdownPayload(): { id: number; name: string; time_limit: number; isAlive: boolean }[]
    {
        return this.game.Players.map((p) => ({
            id: p.id,
            name: p.name,
            time_limit: p.time_limit,
            isAlive: p.isAlive,
        }));
    }

    /**
     * Advance timers by one second: during an active Nope stack, only eligible Nope players tick;
     * otherwise the active turn / favor / defuse actor ticks.
     */
    public tickTurnTimers(): TickTurnResult
    {
        let nopeTimerRefuseResult: unknown = undefined;

        if (this.game.status !== 'ongoing')
        {
            return {
                countdownUpdate: this.buildCountdownPayload(),
                gameEnded: this.isGameEnded(),
                nopeTimerRefuseResult,
            };
        }

        if (this.isNopeStackActive())
        {
            for (const p of this.game.Players)
            {
                if (!p.isAlive || p.status === 'dead' || p.status === 'offline')
                {
                    continue;
                }
                if (this.playerHasNopeCard(p.id) && p.time_limit > 0)
                {
                    p.time_limit -= 1000;
                }
            }

            let guard = 0;
            while (guard++ < 24 && this.isNopeStackActive())
            {
                const expired = this.game.Players.filter(
                    (p) => p.isAlive && this.playerHasNopeCard(p.id) && p.time_limit <= 0,
                );
                if (expired.length === 0)
                {
                    break;
                }
                const pid = expired[0].id;
                const result = this.handleRefuseToPlayNope(pid);
                nopeTimerRefuseResult = result;
                if (this.isGameEnded())
                {
                    return {
                        countdownUpdate: this.buildCountdownPayload(),
                        gameEnded: true,
                        nopeTimerRefuseResult,
                    };
                }
                if (result != null && typeof result === 'object' && 'error' in result)
                {
                    break;
                }
                if (!this.isNopeStackActive())
                {
                    break;
                }
                if (
                    result != null &&
                    typeof result === 'object' &&
                    'action' in result &&
                    (result as { action: string }).action === 'waiting_for_play_or_not_nope_button'
                )
                {
                    this.applyNopePhaseStatuses();
                    break;
                }
            }
        }
        else
        {
            const current_player = this.game.Players.find((p) => p.isTurn);
            if (!current_player)
            {
                return {
                    countdownUpdate: this.buildCountdownPayload(),
                    gameEnded: this.isGameEnded(),
                    nopeTimerRefuseResult,
                };
            }
            let current_player_turn = current_player;

            if (current_player.status === 'waiting_for_favor_card')
            {
                const giver = this.game.Players.find((p) => p.status === 'select_card_to_give');
                if (giver)
                {
                    current_player_turn = giver;
                }
                if (current_player_turn.time_limit === 0)
                {
                    const [random_card] = current_player_turn.hand.splice(
                        Math.floor(Math.random() * current_player_turn.hand.length),
                        1,
                    );
                    this.setPlayerStatus(current_player_turn.id, 'playing');
                    current_player.hand.push(random_card);
                    current_player.status = 'playing';
                }
            }
            else if (current_player.status === 'defuse_exploding_kitten')
            {
                if (current_player.time_limit === 0)
                {
                    const defuse_card = current_player.hand.find((c) => c.name === 'defuse')!;
                    this.discardCards(current_player, [defuse_card]);
                    const explodingkittens_card = current_player.hand.find((c) => c.name === 'exploding-kitten')!;
                    current_player.hand = current_player.hand.filter((c) => c.name !== 'exploding-kitten');
                    const placement = Math.floor(Math.random() * (this.game.deck.length + 1));
                    this.game.deck.splice(placement, 0, explodingkittens_card);
                    this.game.pendingExplodingKittenPlayerId = undefined;
                }
            }

            if (current_player_turn.time_limit <= 0)
            {
                this.setPlayerStatus(current_player_turn.id, 'offline');
                this.setPlayerAsDead(current_player_turn.id, 'timer');
                if (!this.isGameEnded())
                {
                    this.nextTurn();
                }
            }
            else
            {
                current_player_turn.time_limit -= 1000;
            }
        }

        return {
            countdownUpdate: this.buildCountdownPayload(),
            gameEnded: this.isGameEnded(),
            nopeTimerRefuseResult,
        };
    }

    public pullPendingDeathEvents(): { playerId: number; reason: string }[]
    {
        const out = this.pendingDeathEvents;
        this.pendingDeathEvents = [];
        return out;
    }

    public setPlayerStatus(playerId: Player['id'], status: Player['status'])
    {
        const player = this.game.Players.find((p) => p.id === playerId)!;
        if (!player) return;
        player.status = status;
    }

    public setPlayerAsDead(playerId: Player['id'], reason: string = 'eliminated')
    {
        const player = this.game.Players.find((p) => p.id === playerId)!;
        if (!player) return;
        player.status = 'dead';
        player.isAlive = false;
        player.order = this.game.Players.filter((p) => p.isAlive).length;
        this.pendingDeathEvents.push({ playerId, reason });
    }

    public getValidCardNames(): CardType[] {
        return [
            'defuse', 'skip', 'attack', 'shuffle', 'see-future',
            'favor', 'nope', 'cat-tacocat', 'cat-hairy',
            'cat-cattermelon', 'cat-rainbow', 'cat-beard', 
        ];
    }

    public getPendingExplodingKittenCard(playerId: Player['id']): Card | null {
        if (this.game.pendingExplodingKittenPlayerId !== playerId) return null;
        const player = this.game.Players.find((p) => p.id === playerId);
        if (!player) return null;
        return player.hand.find((c) => c.name === 'exploding-kitten') ?? null;
    }

    public resolveNameCard(playerId: Player['id'], cardName: CardType) {
        const player = this.game.Players.find((p) => p.id === playerId);
        if (!player) return { error: 'player not found' };
        if (player.status !== 'name_card') return { error: 'you are not in name_card state' };

        const targetId = this.game.active_card_data.selected_player_id;
        if (targetId == null) return { error: 'no target player selected' };

        const target = this.game.Players.find((p) => p.id === targetId);
        if (!target || !target.isAlive) return { error: 'invalid target player' };

        const validCardNames = this.getValidCardNames();
        if (!validCardNames.includes(cardName)) return { error: 'invalid card name' };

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
        this.resetStatusesAfterInteraction(player.id);

        return { action: 'resolved_three_of_a_kind' as const };
    }

    public setFvorPlayerStatus(requesterPlayerId: Player['id'], selectedPlayerId: Player['id'])
    {
        const requesterPlayer = this.game.Players.find((p) => p.id === requesterPlayerId)!;
        const selectedPlayer = this.game.Players.find((p) => p.id === selectedPlayerId)!;
        
        this.setPlayerStatus(requesterPlayerId, 'waiting_for_favor_card');
        this.setPlayerStatus(selectedPlayerId, 'select_card_to_give');
    }

  async waitForAllPLayerToJoin(
    socketsInRoom:  RemoteSocket<DecorateAcknowledgementsWithMultipleResponses<DefaultEventsMap>, any>[], 
    expectedPlayerIds: number[], 
  )
  {
      const connectedUserIds = new Set(
      socketsInRoom
        .map((s) => {
          const d = (s as unknown as { data?: { user?: { id: unknown } } }).data;
          const id = d?.user?.id;
          return typeof id === 'number' ? id : Number(id);
        })
        .filter((id) => !Number.isNaN(id)),
    );
    return expectedPlayerIds.length > 0 && expectedPlayerIds.every((id) => connectedUserIds.has(id));
  }
  getDatastack()
  {
    return this.game.active_card_stack;
  }

  

}

