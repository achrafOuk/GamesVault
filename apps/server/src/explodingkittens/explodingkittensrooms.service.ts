import { Injectable } from '@nestjs/common';

type CardType =
  | 'exploding-kitten'
  | 'defuse'
  | 'skip'
  | 'attack'
  | 'shuffle'
  | 'see-future'
  | 'favor'
  | 'nope'
  | 'cat-tacocat'
  | 'cat-hairy'
  | 'cat-cattermelon'
  | 'cat-rainbow'
  | 'card-back'
  | 'cat-beard';

interface Card {
  id?: number;
  name: CardType;
  asset?: string;
  description?: string;
}

interface Player {
  id: number;
  name: string;
  hand: Card[];
  isAlive: boolean;
  draw_count: number;
  isTurn?: boolean;
  status : "thinking" | 'playing' | 'select_player' | 'waiting' | 'dead'
  // TODO: add time limiter for each player
}

interface ExplodingkittensGame {
  id: number;
  Players: Player[];
  deck: Card[];
  discard: Card[];
  status: 'waiting' | 'ongoing' | 'ended';
  // handle the current active card (attack, favor, 2 of kind, 3 of kind)
  active_card: Card | undefined;
  idCounter: number; // id used to give to cards
  turnOrder: number[];
  currentTurnIndex: number;
}

interface PlayerClient extends Omit<Player, 'hand' > {
  hand_count: number;
}

type Pretty<T> = {
    [k in keyof T] : T[k]
}

interface ExplodingkittensGameClient {
  player: Player;
  opponents: Pretty<PlayerClient>[];
  deck: number;
  discard: Card[];
  status: 'waiting' | 'start' | 'ongoing' | 'ended';
}

// CARD ASSETS
const CARDS_ASSETS: Record<CardType, Omit<Card, 'id'>> = {
  'exploding-kitten': { name: 'exploding-kitten', asset: 'https://explodi.ng/images/cards/exploding-kitten/artworks/Exploding-Kitten-House-Grenade.jpg', description: '' },
  'defuse': { name: 'defuse', asset: 'https://explodi.ng/images/cards/defuse/artworks/Defuse-Via-3AM-Flatulence.jpg', description: '' },
  'skip': { name: 'skip', asset: 'https://explodi.ng/images/cards/skip/artworks/Skip-Commandeer-a-Bunnyraptor.jpg', description: '' },
  'attack': { name: 'attack', asset: 'https://explodi.ng/images/cards/attack-2x/artworks/Attack-Bear-o-Dactyl.jpg', description: '' },
  'shuffle': { name: 'shuffle', asset: 'https://explodi.ng/images/cards/shuffle/artworks/Shuffle-A-Kraken-Emerges-and-Hes-Super-Upset.jpg', description: '' },
  'see-future': { name: 'see-future', asset: 'https://explodi.ng/images/cards/see-the-future-3x/artworks/See-the-Future-Ask-the-All-Seeing-Goat-Wizard.jpg', description: '' },
  'favor': { name: 'favor', asset: 'https://explodi.ng/images/cards/favor/artworks/Favor-Fall-So-Deeply-in-Love.jpg', description: '' },
  'nope': { name: 'nope', asset: 'https://explodi.ng/images/cards/nope/artworks/Nope-a-Nope-Ninja.jpg', description: '' },
  'cat-tacocat': { name: 'cat-tacocat', asset: 'https://explodi.ng/images/cards/cat-card/artworks/Tacocat.jpg', description: '' },
  'cat-hairy': { name: 'cat-hairy', asset: 'https://explodi.ng/images/cards/cat-card/artworks/Hairy-Potato-Cat.jpg', description: '' },
  'cat-cattermelon': { name: 'cat-cattermelon', asset: 'https://explodi.ng/images/cards/cat-card/artworks/Cattermelon.jpg', description: '' },
  'cat-rainbow': { name: 'cat-rainbow', asset: 'https://explodi.ng/images/cards/cat-card/artworks/Rainbow-Ralphing-Cat.jpg', description: '' },
  'cat-beard': { name: 'cat-beard', asset: 'https://explodi.ng/images/cards/cat-card/artworks/Beard-Cat.jpg', description: '' },
  'card-back': { name: 'card-back', asset: 'https://x.boardgamearena.net/data/themereleases/current/games/explodingkittens/250114-0856/img/exploding-kittens-base-back.jpg', description: '' },
};

export type MakeMove = |
{
  "action": "play_card",
  "selected_card": Card['id'][],
} | 
{
  "action": "end_turn",
  "selected_card": Card['id'][],
}

// class that handle the game logic of each room, and store the game data
// @Injectable()
export class ExplodingkittensroomsService {
    private game: ExplodingkittensGame;

     private initPlayerData(player: Pick<Player, 'id' | 'name'>): Player {
        return { ...player, hand: [], isAlive: true, draw_count: 1, status: 'waiting' };
    }
    constructor(roomId:ExplodingkittensGame['id'], players:  Pick<Player, 'id' | 'name'>[])
    {
        const players_data = players.map((p) => this.initPlayerData(p));
        this.game = {
            id: roomId,
            Players: players_data,
            deck: [],
            discard: [],
            status: 'waiting',
            active_card: undefined,
            idCounter: 0,
            turnOrder: [],
            currentTurnIndex: 0,
        };
        this.loadGameAssets();
    }

    // function to start the game
    public loadGameAssets() {
        const game = this.game;
        if (game.Players.length <= 0) throw new Error('Not enough players');
        game.deck = this.buildDeck();
        game.deck = this.shuffle(game.deck);
        game.Players = this.giveDefuseCards(game.Players, game.idCounter);
        game.Players = this.dealInitialCards(game.deck, game.Players);
        game.deck = this.insertExplodingKittens(game.deck, game.Players, game.idCounter);
        this.determinePlayOrder(game);
        this.setCurrentPlayer(game);
        game.status = 'ongoing';
    }

    public getGameData(clientId: Player['id'])
    {
        const game = this.game;
        if (game.Players.length <= 0) throw new Error('Not enough players');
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
                    isTurn: this.game.currentTurnIndex === p.id,
                    draw_count: p.draw_count,
                    status: this.game.currentTurnIndex === p.id ? 'thinking' : 'waiting',
                };
            }),
        }
        gameDataClient.player = {
            ...gameDataClient.player, 
            status : this.game.currentTurnIndex === clientId ? 'thinking' : 'waiting',
            isTurn: this.game.currentTurnIndex === clientId,
        }
        return gameDataClient;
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
            const card = deck.pop();
            if (card) player.hand.push(card);
        });
        }
        return players;
    }

    private insertExplodingKittens(deck: Card[], players: Player[], idCounter: number): Card[] {
        const count = players.length - 1;
        for (let i = 0; i < count; i++) {
        const index = Math.floor(Math.random() * deck.length);
        deck.splice(index, 0, { id: idCounter++, ...CARDS_ASSETS['exploding-kitten'] });
        }
        return deck;
    }

    private determinePlayOrder(game: ExplodingkittensGame) {
        game.turnOrder = [...game.Players].sort(() => Math.random() - 0.5).map((p) => p.id);
        game.currentTurnIndex = game.turnOrder[0];
    }

    private setCurrentPlayer(game: ExplodingkittensGame) {
        game.Players = game.Players.map((p) => ({
        ...p,
        isTurn: p.id === game.turnOrder[game.currentTurnIndex],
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

    private nextTurn() {
        const game = this.game;
        const totalPlayers = game.turnOrder.length;
        const currentPlayerId = game.turnOrder[game.currentTurnIndex];
        const currentPlayer = game.Players.find((p) => p.id === currentPlayerId);
        if (currentPlayer?.draw_count != null)
        {
            currentPlayer.draw_count = 1;
        }
        do {
            game.currentTurnIndex = (game.currentTurnIndex + 1) % totalPlayers;
            const nextPlayerId = game.turnOrder[game.currentTurnIndex];
            const nextPlayer = game.Players.find((p) => p.id === nextPlayerId);
            if (nextPlayer?.isAlive) 
            {
                nextPlayer.draw_count = 1;
                break;
            }
        } while (true);
        this.setCurrentPlayer(game);
    }

    // -------------------------------
    // Game management
    // -------------------------------
    private isPlayerTurn(playerId: Player['id'])
    {
        if (!this.isPlayerInRoom(playerId))
        {
            console.error('error');
            return ;
        }
        let room = this.game;
        return room.turnOrder[room.currentTurnIndex] === playerId;
    }

    private drawCard(player: Pick<Player, 'id' | 'draw_count'>,)
    {
        const game = this.game;
        // this won't be empty
        for (let i=0; i < player.draw_count; i++)
        {
            const card = game.deck.pop();
            // this is for the compiler, this wont happend at all
            if (!card) { return ; }
            const p1 = game.Players.find((p:Player) => {
                return p.id === player.id
            });
            p1?.hand.push(card);
        }
    }

    private validatePlayedCards(player: Player, selectedCards: Card[]) {
        // Must play 1–3 cards
        if (selectedCards.length < 1 || selectedCards.length > 3) {
            return false;
        }
        // All cards must be the same type
        const cardName = selectedCards[0].name;
        if (!selectedCards.every((c) => c.name === cardName)) {
            return false;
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

    private attack_player(attackerId: Player['id'], attackedId: Player['id'])
    {
        // the attacker skip its turn and does not draw a card
        const attacker = this.game.Players.find((p) => p.id === attackerId);
        const attacked = this.game.Players.find((p) => p.id === attackedId);
        attacker!.draw_count = 0;
        attacked!.draw_count *= 2;
    }

    private resolveCardsFromHand(player: Player, ids: number[]): Card[] | null {
        const resolved: Card[] = [];
        for (const id of ids) {
        const card = player.hand.find((c) => c.id === id);
        if (!card) return null;
        resolved.push(card);
        }
        return resolved;
    }

    public hanlePlayerMovement(move:MakeMove,playerId: Player['id'])
    {
        // TODO: need to implement those in this order:
        // 1 - shuffle (done)
        /// 1 - skip: player does not draw any card in their turn (done)
        // 1 - see the future: send 3 top cards (done)
        // attack (): player will skip draw phase and can selects another that must draw 2 cards (done)
        // 1 - favor: One player must give you a card of their choice. 
        // 2 of a kind: player get one random card from a choosen player
        // 3 of a kind: player name a card and get it
        // nope (need to handle multiple nopes)
        const player = this.game.Players.find((p) => p.id === playerId);
        if (!player) return ;
        if (!this.isPlayerTurn(player.id)) 
        {
            return 'you are allowed to play this move';
        }
        if (move.action === "play_card")
        {
            const cardIds: number[] = move.selected_card
            .map((c:any) => c.id)
            .filter((id): id is number => id !== undefined);
            const cards = this.resolveCardsFromHand(
                player!,
                cardIds,
            );
            if (!cards)
            {
                return "you cannot play card(s) you don't have"
            }
            // Validate combo rules: 1–3 same cards
            if (!this.validatePlayedCards(player!, cards)) 
            {
                return 'invalid combo rules: select 1 to 3  of the same cards '
            }
            if (cards.length === 1)
            {
                if (cards[0].name.includes('cat')) return 'you cannot select one of this card';
            }
            // discard card from hand into the discard
            for (const card of cards) {
                const idx = player.hand.findIndex((c) => c.id === card.id);
                if (idx !== -1) {
                    const [removed] = player.hand.splice(idx, 1);
                    this.game.discard.push(removed);
                }
            }
            if (cards.length === 1)
            {
                if (cards[0].name === "skip")
                {
                    return this.skipTurn(player);
                }
                else if (cards[0].name === "see-future")
                {
                    return this.seeTheFuture();
                }
                else if (cards[0].name === "shuffle")
                {
                    return this.shuffle(this.game.deck);
                }
            }
            // todo: handle the cards that need to select another player
            player.status = 'playing';
            return true;
        }
        else if (move.action === "end_turn")
        {
            this.drawCard(player);
            this.nextTurn();
            player.status = 'waiting';
            return true;
        }
    }
}

