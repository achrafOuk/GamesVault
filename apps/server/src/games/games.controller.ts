import { Controller, Get, Param, Query } from "@nestjs/common";
import {
	ApiOkResponse,
	ApiOperation,
	ApiParam,
	ApiTags,
} from "@nestjs/swagger";
import {
	GAME_ROUTE_SLUGS,
	GetGameResultParamsDto,
} from "./dto/get-game-result-params.dto";
import { GetLeaderboardParamsDto } from "./dto/get-leaderboard-params.dto";
import { GetUserGameHistoryParamsDto } from "./dto/get-user-game-history-params.dto";
import { GetUserStatsParamsDto } from "./dto/get-user-stats-params.dto";
import { PaginatedUserGameHistoryDto } from "./dto/paginated-user-game-history.dto";
import { PaginationQueryDto } from "./dto/pagination-query.dto";
import { GamesService } from "./games.service";
import { UserGameProfileService } from "./user-game-profile.service";
import { GameType } from "./entities/game-type.enum";

@ApiTags("games")
@Controller("games")
export class GamesController {
	constructor(
		private readonly gamesService: GamesService,
		private readonly usergameprofile: UserGameProfileService,
	) {}

	@Get("result/:game/:roomId")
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
		type: PaginatedUserGameHistoryDto,
		description:
			"`data` rows differ by game: football includes blueScore, redScore, isWinner; exploding-kittens includes score, players_count, isWinner, game_results.",
	})
	getUserGameHistory(
		@Param() params: GetUserGameHistoryParamsDto,
		@Query() query: PaginationQueryDto,
	) {
		return this.gamesService.getUserGameHistory(params, query);
	}

	@Get("stats/:game/:userId")
	getUserStats(@Param() params: GetUserStatsParamsDto) {
		return this.gamesService.getUserStats(params);
	}

	@Get("leaderboard/:game")
	getLeaderboard(
		@Param() params: GetLeaderboardParamsDto,
		@Query() query: PaginationQueryDto,
	) {
		return this.gamesService.getLeaderboard(params, query);
	}

	@Get('profile/:game/:userId')
	@ApiOperation({
		summary: "User profile",
		description:
			"Returns profile on user",
	})
	@ApiParam({
		name: "game",
		enum: GAME_ROUTE_SLUGS,
		description: "Game slug: football or exploding-kittens",
	})
	@ApiParam({ name: "userId", type: Number, description: "User id" })

	async getUserProfile(
		@Param() params: GetUserGameHistoryParamsDto,
	)
	{
		const game = params.game === 'exploding-kittens' ? GameType.EXPLODING_GAME : GameType.FOOTBALL;
		const result = await  this.usergameprofile.getUserProfile(
			params.userId,
			game
		);
		return result;

	}

}
