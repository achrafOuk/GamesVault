import type { Provider } from "@nestjs/common";
import { getRepositoryToken } from "@nestjs/typeorm";
import { ExplodingKittensResults } from "./entities/exploding-kittens-results.entity";
import { FootballPlayerMatchStats } from "./entities/football-playeys-match-stats.entity";
import { FootballStats } from "./entities/football-stats.entity";
import { GameRoom } from "./entities/game-room.entity";
import { Matches } from "./entities/matches.entity";
import { UsersGameProfile } from "./entities/users-game-profile.entity";
import { User } from "../users/entities/user.entity";

/** TypeORM repository mocks for unit tests (empty stubs). */
export const gamesRepositoryMockProviders: Provider[] = [
	{ provide: getRepositoryToken(ExplodingKittensResults), useValue: {} },
	{ provide: getRepositoryToken(FootballPlayerMatchStats), useValue: {} },
	{ provide: getRepositoryToken(FootballStats), useValue: {} },
	{ provide: getRepositoryToken(GameRoom), useValue: {} },
	{ provide: getRepositoryToken(Matches), useValue: {} },
	{ provide: getRepositoryToken(UsersGameProfile), useValue: {} },
	{ provide: getRepositoryToken(User), useValue: {} },
];
