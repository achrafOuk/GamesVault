import { Controller, Get, Param, Query } from "@nestjs/common";
import {
	ApiExtraModels,
	ApiOkResponse,
	ApiOperation,
	ApiParam,
	ApiQuery,
	ApiTags,
	getSchemaPath,
} from "@nestjs/swagger";
import {
	GAME_ROUTE_SLUGS,
	GetGameResultParamsDto,
} from "./dto/get-game-result-params.dto";
import { GetLeaderboardParamsDto } from "./dto/get-leaderboard-params.dto";
import { GetUserGameHistoryParamsDto } from "./dto/get-user-game-history-params.dto";
import { GetUserStatsParamsDto } from "./dto/get-user-stats-params.dto";
import { PaginatedLeaderboardDto } from "./dto/paginated-leaderboard.dto";
import {
	PaginatedExplodingKittensUserGameHistoryDto,
	PaginatedFootballUserGameHistoryDto,
} from "./dto/paginated-user-game-history.dto";
import { PaginationQueryDto } from "./dto/pagination-query.dto";
import { UserGameProfilePublicDto } from "./dto/user-game-profile-public.dto";
import { GamesService } from "./games.service";
import {
	gameRouteSlugToGameType,
	UserGameProfileService,
} from "./user-game-profile.service";
import {
	UserExplodingKittensGameStatDto,
	UserFootballGameStatDto,
} from "./dto/get-user-game-stats.dto";
import {
	ExplodingKittensHistoryGameResultEntryDto,
	FootballHistoryTeamPlayerDto,
	UserExplodingKittensGameHistoryRowDto,
	UserFootballGameHistoryRowDto,
} from "./dto/user-game-history-rows.dto";

@ApiTags("games")
@ApiExtraModels(
	UserExplodingKittensGameStatDto,
	UserFootballGameStatDto,
	FootballHistoryTeamPlayerDto,
	UserFootballGameHistoryRowDto,
	ExplodingKittensHistoryGameResultEntryDto,
	UserExplodingKittensGameHistoryRowDto,
	PaginatedFootballUserGameHistoryDto,
	PaginatedExplodingKittensUserGameHistoryDto,
)
@Controller("games")
export class GamesController {
	constructor(
		private readonly gamesService: GamesService,
		private readonly usergameprofile: UserGameProfileService,
	) {}

	@Get("result/:game/:roomId")
	@ApiOperation({
		summary: "Match result for a room",
		description:
			"Returns the stored result for the given game and room identifier.",
	})
	@ApiParam({
		name: "game",
		enum: GAME_ROUTE_SLUGS,
		description: "Game slug: football or exploding-kittens",
	})
	@ApiParam({ name: "roomId", type: Number, description: "Game room id" })
	@ApiOkResponse({
		description: "Result payload; shape depends on `game`",
		schema: { type: "object", additionalProperties: true },
	})
	getGameResult(@Param() params: GetGameResultParamsDto) {
		return this.gamesService.getGameResult(params);
	}

	@Get("history/:game/:userId")
	@ApiOperation({
		summary: "Paginated match history for a user",
		description:
			"Returns football or Exploding Kittens history based on `game`. Use `page` and `limit` query parameters (defaults: page=1, limit=20).",
	})
	@ApiParam({
		name: "game",
		enum: GAME_ROUTE_SLUGS,
		description: "Game slug: football or exploding-kittens",
	})
	@ApiParam({ name: "userId", type: Number, description: "User id" })
	@ApiOkResponse({
		description:
			"Schema depends on path `game`: `football` → `PaginatedFootballUserGameHistoryDto` (`data[]` has `blueScore`, `redScore`, `isWinner`, `redTeam`, `blueTeam`, `match_date`); `exploding-kittens` → `PaginatedExplodingKittensUserGameHistoryDto` (`data[]` has `id`, `score`, `players_count`, `isWinner`, `game_results`, `match_date`).",
		schema: {
			oneOf: [
				{ $ref: getSchemaPath(PaginatedFootballUserGameHistoryDto) },
				{ $ref: getSchemaPath(PaginatedExplodingKittensUserGameHistoryDto) },
			],
		},
	})
	@ApiQuery({
		name: "page",
		required: false,
		type: Number,
		description: "Page number (1-based), default 1",
	})
	@ApiQuery({
		name: "limit",
		required: false,
		type: Number,
		description: "Page size, default 20, max 100",
	})
	getUserGameHistory(
		@Param() params: GetUserGameHistoryParamsDto,
		@Query() query: PaginationQueryDto,
	) {
		return this.gamesService.getUserGameHistory(params, query);
	}

	@Get("stats/:game/:userId")
	@ApiOperation({
		summary: "User statistics for a game",
		description:
			"Returns the user's `users_game_profile` row for the game (`statsId`, `gameType`, `win`, `loss`, `played`, `xp`, `level`). " +
			"When `game` is **football**, the payload also includes **`goals`**, **`assists`**, and **`mvp`**: running totals from `football_stats` (updated when each match is stored). " +
			"**Exploding Kittens** responses omit those three fields. " +
			"Returns **404** if the user or their profile row for that game does not exist.",
	})
	@ApiParam({
		name: "game",
		enum: GAME_ROUTE_SLUGS,
		description: "Game slug: football or exploding-kittens",
	})
	@ApiParam({ name: "userId", type: Number, description: "User id" })
	@ApiOkResponse({
		description:
			"Schema depends on path `game`: `exploding-kittens` → `UserExplodingKittensGameStatDto`; `football` → `UserFootballGameStatDto` (includes `goals`, `assists`, `mvp`).",
		schema: {
			oneOf: [
				{ $ref: getSchemaPath(UserExplodingKittensGameStatDto) },
				{ $ref: getSchemaPath(UserFootballGameStatDto) },
			],
		},
	})
	getUserStats(@Param() params: GetUserStatsParamsDto) {
		return this.gamesService.getUserStats(params);
	}

	@Get("leaderboard/:game")
	@ApiOperation({
		summary: "Paginated leaderboard",
		description:
			"Players ranked by level then xp for the given game. Global `position` is stable across pages. Use `page` and `limit` (defaults: page=1, limit=20; max limit=100).",
	})
	@ApiParam({
		name: "game",
		enum: GAME_ROUTE_SLUGS,
		description: "Game slug: football or exploding-kittens",
	})
	@ApiQuery({
		name: "page",
		required: false,
		type: Number,
		description: "Page number (1-based), default 1",
	})
	@ApiQuery({
		name: "limit",
		required: false,
		type: Number,
		description: "Page size, default 20, max 100",
	})
	@ApiOkResponse({
		type: PaginatedLeaderboardDto,
		description: "Leaderboard entries and pagination metadata",
	})
	getLeaderboard(
		@Param() params: GetLeaderboardParamsDto,
		@Query() query: PaginationQueryDto,
	) {
		return this.usergameprofile.leaderBoard(
			gameRouteSlugToGameType(params.game),
			query,
		);
	}

	@Get("profile/:game/:userId")
	@ApiOperation({
		summary: "Public game profile for a user",
		description:
			"Returns nickname, avatar, level, and xp for the user in the given game. Omitting a profile row yields an empty response body.",
	})
	@ApiParam({
		name: "game",
		enum: GAME_ROUTE_SLUGS,
		description: "Game slug: football or exploding-kittens",
	})
	@ApiParam({ name: "userId", type: Number, description: "User id" })
	@ApiOkResponse({
		type: UserGameProfilePublicDto,
		description:
			"Display fields when a `users_game_profile` row exists for the user and game",
	})
	async getUserProfile(@Param() params: GetUserGameHistoryParamsDto) {
		return this.usergameprofile.getUserProfile(
			params.userId,
			gameRouteSlugToGameType(params.game),
		);
	}

}
