export type a = {
    a: string;
    b: number;
}

// Game types
export type {
  Coordinates,
  PlayerInput,
  PlayerData,
  BallData,
  PlayerMatchStats,
  MatchResult,
  MatchWinner,
  Snapshot,
  RoomAssignment,
  TextStyle,
  Powerup,
  PlayerEffect,
  Power,
} from './src/game/football';

export { formatMatchTime, PowerupType } from './src/game/football';

// export { CardType, Player, ExplodingkittensGame, ExplodingkittensGameClient, MakeMove } from './src/game/exploding_kittens';
export { CARDS_ASSETS, type CardType, type Card, type Player, type ActiveCardData, type ExplodingkittensGame, type PlayerClient, type ExplodingkittensGameClient, type MakeMove } from "./src/game/exploding_kittens";