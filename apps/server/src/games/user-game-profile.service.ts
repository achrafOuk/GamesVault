import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import type { GameRouteSlug } from "./dto/get-game-result-params.dto";
import { UsersGameProfile } from "./entities/users-game-profile.entity";
import { GameType } from "./entities/game-type.enum";
import { User } from "../users/entities/user.entity";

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

	async getBasicGameStats(
		userId: number,
		gameType: GameType,
	): Promise<UsersGameProfile> {
		const user = await this.userRepository.findOne({ where: { id: userId } });
		if (!user) {
			throw new NotFoundException("user does not exists");
		}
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
		profile.level = this.calculateLevelFromXp(profile.xp);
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
        let result = await  this
        .usersGameProfileRepository
        .createQueryBuilder('ugp')
        .select([
            'u.nickname',
            'u.profilePic',
            'ugp.level',
            'ugp.xp',
            'u.id',
        ])
        .innerJoin(User, 'u', 'ugp.user_id = u.id')
        .where('ugp.game_type = :game', {game})
        .getRawOne();
        return result;
    }
}
