import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { MatchResult, Player } from "@ft_transcendence/shared";
import type { GetGameResultParamsDto } from "./dto/get-game-result-params.dto";
import type { GetLeaderboardParamsDto } from "./dto/get-leaderboard-params.dto";
import type { GetUserGameHistoryParamsDto } from "./dto/get-user-game-history-params.dto";
import type { GetUserStatsParamsDto } from "./dto/get-user-stats-params.dto";
import type { PaginationQueryDto } from "./dto/pagination-query.dto";
import { ExplodingKittensResults } from "./entities/exploding-kittens-results.entity";
import {
	FootballPlayerMatchStats,
	Team,
} from "./entities/football-playeys-match-stats.entity";
import { FootballStats } from "./entities/football-stats.entity";
import { GameRoom } from "./entities/game-room.entity";
import { Matches, Winner } from "./entities/matches.entity";
import { UsersGameProfile } from "./entities/users-game-profile.entity";
import { GameType } from "./entities/game-type.enum";
import { User } from "../users/entities/user.entity";

export type gameResult = {game: "exploding-kittens", data:Pick<Player, 'id' | 'name' | 'order'>[]}
		| {game: "football", data: MatchResult}

@Injectable()
export class GamesService {
	constructor(
		@InjectRepository(ExplodingKittensResults)
		private readonly explodingKittensResultsRepository: Repository<ExplodingKittensResults>,
		@InjectRepository(FootballPlayerMatchStats)
		private readonly footballPlayerMatchStatsRepository: Repository<FootballPlayerMatchStats>,
		@InjectRepository(FootballStats)
		private readonly footballStatsRepository: Repository<FootballStats>,
		@InjectRepository(GameRoom)
		private readonly gameRoomRepository: Repository<GameRoom>,
		@InjectRepository(Matches)
		private readonly matchesRepository: Repository<Matches>,
		@InjectRepository(UsersGameProfile)
		private readonly usersGameProfileRepository: Repository<UsersGameProfile>,

		@InjectRepository(User)
		private readonly userRepository: Repository<User>,

	) {}

	async getGameResult(_params: GetGameResultParamsDto)
	{
	}

	private async saveRoom(game: GameType) {
		const room = this.gameRoomRepository.create({
			game_type: game,
		});
		await this.gameRoomRepository.save(room);
		return room;
	}

	async saveGameResult(
		room: {game: "exploding-kittens", data:Pick<Player, 'id' | 'name' | 'order'>[]}
		| {game: "football", data: MatchResult}
	)
	{
		if (room.game === 'exploding-kittens')
		{
			this.storeExplodingKittensResult(room.data);
			return ;
		}
		this.storeFootballMatchResult(room.data)
	}


	private async storeExplodingKittensResult(
		players:Pick<Player, 'id' | 'order'>[]
	)
	{
		// create new room
		const room = await this.saveRoom(GameType.EXPLODING_GAME);
		const playersCount = players.length;
		// store the players
		for (let i=0; i < players.length; i++)
		{
			// get the user id
			const user = await this.userRepository
			.findOne({
				where:{
					id:players[i].id
				}
			});
			if (!user) continue;
			const result = this.
			explodingKittensResultsRepository
			.create({
				game_room:room,
				score:players[i].order,
				isWinner: players[i].order === 0,
				user:user,
				playersCount,
			})
			this.
			explodingKittensResultsRepository
			.save(result);
		}
	}

	private async storeFootballMatchResult(matchResult: MatchResult) {
		const room = await this.saveRoom(GameType.FOOTBALL);

		const mvp = await this.userRepository.findOne({
			where: { id: matchResult.mvpUserId as number },
		});
		if (!mvp) return;

		const match = this.matchesRepository.create({
			gameRoom: room,
			winner: matchResult.winner as Winner,
			blueScore: matchResult.blueScore,
			redScore: matchResult.redScore,
			duration: matchResult.duration,
			mvp,
		});
		await this.matchesRepository.save(match);

		const statsEntities: FootballPlayerMatchStats[] = [];
		for (const stat of matchResult.playerStats) {
			const user = await this.userRepository.findOne({
				where: { id: stat.userId },
			});
			if (!user) continue;
			statsEntities.push(
				this.footballPlayerMatchStatsRepository.create({
					user,
					team: stat.team === "blue" ? Team.BLUE : Team.RED,
					goals: stat.goals,
					assists: stat.assists,
					game_room: room,
				}),
			);
		}

		const savedPlayerStats =
			statsEntities.length > 0
				? await this.footballPlayerMatchStatsRepository.save(statsEntities)
				: [];

		return { match, playerStats: savedPlayerStats };
	}

	private buildPaginationMeta(
		total: number,
		page: number,
		limit: number,
	) {
		return {
			total,
			page,
			limit,
			totalPages: limit > 0 ? Math.ceil(total / limit) : 0,
		};
	}

	private async getFootballUserGameHistory(
		userId: number,
		query: PaginationQueryDto,
	) {
		const page = query.page ?? 1;
		const limit = query.limit ?? 20;
		const skip = (page - 1) * limit;

		const baseQb = this.matchesRepository
			.createQueryBuilder("m")
			.innerJoin(
				FootballPlayerMatchStats,
				"fpm",
				"fpm.game_room_id = m.game_room_id",
			)
			.where("fpm.user_id = :id", { id: userId });

		const total = await baseQb.clone().getCount();

		const data = await baseQb
			.clone()
			.select("m.blueScore", "blueScore")
			.addSelect("m.redScore", "redScore")
			.addSelect(
				"CASE WHEN m.winner = fpm.team THEN true ELSE false END",
				"isWinner",
			)
			.orderBy("m.id", "DESC")
			.skip(skip)
			.take(limit)
			.getRawMany();

		return {
			data,
			meta: this.buildPaginationMeta(total, page, limit),
		};
	}

	private async getExplodingKittensHistory(
		userId: number,
		query: PaginationQueryDto,
	) {
		const page = query.page ?? 1;
		const limit = query.limit ?? 20;
		const skip = (page - 1) * limit;
		const tableName = this.explodingKittensResultsRepository.metadata.tableName;

		const countQb = this.explodingKittensResultsRepository
			.createQueryBuilder("ekr")
			.innerJoin("ekr.user", "ekr_user")
			.where("ekr_user.id = :userId", { userId });

		const total = await countQb.getCount();

		const data = await this.explodingKittensResultsRepository
			.createQueryBuilder("ekr")
			.innerJoin("ekr.user", "ekr_user")
			.where("ekr_user.id = :userId", { userId })
			.select("ekr.score", "score")
			.addSelect("ekr.playersCount", "players_count")
			.addSelect("ekr.isWinner", "isWinner")
			.addSelect(
				`(
					SELECT json_agg(
						json_build_object(
							'score', ekr2.score,
							'isWinner', ekr2.is_winner
						)
						ORDER BY ekr2.score
					)
					FROM "${tableName}" ekr2
					WHERE ekr2.game_room_id = ekr.game_room_id
				)`,
				"game_results",
			)
			.orderBy("ekr.id", "DESC")
			.skip(skip)
			.take(limit)
			.getRawMany();

		return {
			data,
			meta: this.buildPaginationMeta(total, page, limit),
		};
	}

	async getUserGameHistory(
		params: GetUserGameHistoryParamsDto,
		query: PaginationQueryDto,
	) {
		if (params.game === "football") {
			return this.getFootballUserGameHistory(params.userId, query);
		}
		return this.getExplodingKittensHistory(params.userId, query);
	}

	async getUserStats(_params: GetUserStatsParamsDto) {

	}

	async getLeaderboard(
		_params: GetLeaderboardParamsDto,
		_query: PaginationQueryDto,
	) {


	}


}
