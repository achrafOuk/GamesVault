import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import type { GameRouteSlug } from "./dto/get-game-result-params.dto";
import { UsersGameProfile } from "./entities/users-game-profile.entity";
import { GameType } from "./entities/game-type.enum";
import { User } from "../users/entities/user.entity";
import { PaginationQueryDto } from "./dto/pagination-query.dto";
import { FootballStats } from "./entities/football-stats.entity";
import { NotificationsService } from "src/notifications/notifications.service";

export function gameRouteSlugToGameType(slug: GameRouteSlug): GameType {
	if (slug === "football") {
		return GameType.FOOTBALL;
	}
	return GameType.EXPLODING_GAME;
}

export type GameMatchOutcome = "win" | "loss" | "draw";

@Injectable()
export class UserGameProfileService {
	constructor(
		@InjectRepository(UsersGameProfile)
		private readonly usersGameProfileRepository: Repository<UsersGameProfile>,
		@InjectRepository(User)
		private readonly userRepository: Repository<User>,

		@InjectRepository(FootballStats)
		private readonly footballStatsRepository: Repository<FootballStats>,

		private readonly notificationsService: NotificationsService,

	) {}

	/**
	 * Minimum total XP required to be at `level` (level 1 starts at 0 XP).
	 * Level 2 requires 20 XP, level 3 requires 90 XP: threshold(L) = 5 × (L³ − L²) for L ≥ 2.
	 */
	xpThresholdForLevel(level: number): number {
		if (level <= 1) {
			return 0;
		}
		return 5 * (level ** 3 - level ** 2);
	}

	calculateLevelFromXp(xp: number): number {
		const safeXp = Math.max(0, xp);
		let level = 1;
		while (safeXp >= this.xpThresholdForLevel(level + 1)) {
			level++;
		}
		return level;
	}

	calculateNeededXpForNextLevel(currentXp: number): number {
		const currentLevel = this.calculateLevelFromXp(currentXp);
		const nextLevelXpThreshold = this.xpThresholdForLevel(currentLevel + 1);
		return Math.max(0, nextLevelXpThreshold - currentXp);
	}

	async getBasicGameStats(
		userId: number,
		gameType: GameType,
	): Promise<UsersGameProfile> {
		const user = await this.userRepository.findOne({ where: { id: userId } });
		if (!user) {
			throw new NotFoundException("user does not exists");
		}
		const result1 = await this.usersGameProfileRepository.find({
			relations: ['user']
		 }); 
		console.log('result 1:', result1)
		const result = await this.usersGameProfileRepository.findOne({
			where: { user: { id: userId }, gameType },
		});
		if (!result) {
			throw new NotFoundException("stats does not exists");
		}
		return result;
	}

	/** Resolves profile for a route slug (`exploding-kittens` or `football`). */
	async getProfileByGame(
		userId: number,
		game: GameRouteSlug,
	): Promise<UsersGameProfile> {
		return this.getBasicGameStats(userId, gameRouteSlugToGameType(game));
	}

	async saveProfile(profile: UsersGameProfile): Promise<UsersGameProfile> {
		return this.usersGameProfileRepository.save(profile);
	}

	async findOrCreateProfile(
		userId: number,
		gameType: GameType,
	): Promise<UsersGameProfile> {
		const user = await this.userRepository.findOne({ where: { id: userId } });
		if (!user) {
			throw new NotFoundException("user does not exists");
		}
		let profile = await this.usersGameProfileRepository.findOne({
			where: { user: { id: userId }, gameType },
		});
		if (!profile) {
			profile = this.usersGameProfileRepository.create({
				user,
				gameType,
				win: 0,
				loss: 0,
				played: 0,
				xp: 0,
				level: 1,
			});
			await this.usersGameProfileRepository.save(profile);
		}
		if (gameType === GameType.FOOTBALL) {
			const existingStats = await this.footballStatsRepository.findOne({
				where: { user: { id: userId } },
			});
			if (!existingStats) {
				const stats = this.footballStatsRepository.create({
					assists: 0,
					goals: 0,
					mvp: 0,
					user,
				});
				await this.footballStatsRepository.save(stats);
			}
		}
		return profile;
	}

	async recordGameOutcome(
		userId: number,
		gameType: GameType,
		options: { outcome: GameMatchOutcome; xpGained: number },
	): Promise<UsersGameProfile> {
		const profile = await this.findOrCreateProfile(userId, gameType);
		profile.played += 1;
		if (options.outcome === "win") {
			profile.win += 1;
		} else if (options.outcome === "loss") {
			profile.loss += 1;
		}
		profile.xp += options.xpGained;
		const old_level = profile.level;
		profile.level = this.calculateLevelFromXp(profile.xp);
		if (profile.level > old_level) {
			await this.notificationsService.createNotificationAndNotitify(
				userId,
				"NEW_LEVEL",
				`Congratulations! You've reached level ${profile.level} in ${gameType === GameType.FOOTBALL ? "Football" : "Exploding Kittens"}!`,
			);
		}
		return this.usersGameProfileRepository.save(profile);
	}

    async getUserProfile(
        userId: number,
        game: GameType
    )
    {
        const user = await this.userRepository.findOne({ where: { id: userId } });
		if (!user) {
			throw new NotFoundException("user does not exists");
		}
        const result = await  this
        .usersGameProfileRepository
        .createQueryBuilder('ugp')
        .select([
            'u.nickname as nickname',
            'u.profilePic as profilePic',
            'ugp.level as level',
            'ugp.xp as xp',
        ])
        .innerJoin(User, 'u', 'ugp.user_id = u.id')
        .where('ugp.game_type = :game', {game})
        .andWhere('ugp.user_id = :userId', {userId})
        .getRawOne();

        return {...result, xpToNextLevel: this.calculateNeededXpForNextLevel(result.xp)};
    }

	async leaderBoard(game: GameType, query: PaginationQueryDto) {
		const page = query.page ?? 1;
		const limit = query.limit ?? 20;
		const skip = (page - 1) * limit;

		const baseQb = this.usersGameProfileRepository
			.createQueryBuilder("ugp")
			.innerJoin(User, "u", "ugp.user_id = u.id")
			.where("ugp.game_type = :game", { game });

		const total = await baseQb.clone().getCount();

		const rows = await baseQb
			.clone()
			.select([
				"u.id as id",
				"u.nickname as nickname",
				"u.firstName as firstName",
				"u.lastName as lastName",
				"u.profilePic as profilePic",
				"ugp.level as level",
				"ugp.xp as xp",
			])
			.addSelect(
				"ROW_NUMBER() OVER (ORDER BY ugp.level DESC, ugp.xp DESC)",
				"position",
			)
			.orderBy("ugp.level", "DESC")
			.addOrderBy("ugp.xp", "DESC")
			.offset(skip)
			.limit(limit)
			.getRawMany();

		const data = rows.map((row) => ({
			id: Number(row.id),
			nickname: row.nickname || `${row.firstname} ${row.lastname}`,
			profilePic: row.profilePic,
			level: Number(row.level),
			xp: Number(row.xp),
			position: Number(row.position),
		}));

		return {
			data,
			meta: {
				total,
				page,
				limit,
				totalPages: limit > 0 ? Math.ceil(total / limit) : 0,
			},
		};
	}
}
