import { Repository } from "typeorm";
import { IachievementChecker } from "./iachievement-checker";
import { InjectRepository } from "@nestjs/typeorm";
import UserAchievement from "../entities/user-achivements.entity";
import { UsersGameProfile } from "../../games/entities/users-game-profile.entity";
import { GameType } from "../../games/entities/game-type.enum";
import Achievement from "../entities/achievements.entity";
import { User } from "../../users/entities/user.entity";

/**
 * Evaluates Exploding Kittens achievements (seed: play/win counts on
 * {@link UsersGameProfile} for {@link GameType.EXPLODING_GAME}).
 */
export class ExplodingKittensAchievementChecker implements IachievementChecker {
	constructor(
		@InjectRepository(User)
		private userRepository: Repository<User>,
		@InjectRepository(Achievement)
		private achievementRepository: Repository<Achievement>,
		@InjectRepository(UserAchievement)
		private userAchievementRepository: Repository<UserAchievement>,
		@InjectRepository(UsersGameProfile)
		private userGameProfile: Repository<UsersGameProfile>,
	) {}

	async loadUserStats(userId: number): Promise<UsersGameProfile | null> {
		return this.userGameProfile.findOne({
			where: {
				user: { id: userId },
				gameType: GameType.EXPLODING_GAME,
			},
			select: ["win", "loss", "played"],
		});
	}

	async loadAchievements() {
		return this.achievementRepository.find({
			where: { game_name: "exploding_kittens" },
		});
	}

	private checkAchievement(count: number, achievement: Achievement): boolean {
		if (achievement.achievement_type === "progress") {
			if (
				achievement.details.includes("Play") ||
				achievement.details.includes("MVP")
			) {
				return count === achievement.condition;
			}
		}
		return count === achievement.condition;
	}

	async checkAchievements(usersId: number[]): Promise<void> {
		const achievements = await this.loadAchievements();

		for (const userId of usersId) {
			const userStats = await this.loadUserStats(userId);
			if (!userStats) continue;

			const user = await this.userRepository.findOne({
				where: { id: userId },
			});
			if (!user) continue;

			for (const achievement of achievements) {
				if (achievement.details.includes("Play")) {
					const check = this.checkAchievement(
						userStats.played,
						achievement,
					);
					if (check) {
						await this.userAchievementRepository
							.createQueryBuilder("ua")
							.update()
							.set({ obtiened_at: new Date() })
							.where("ua.user_id = :userId", { userId })
							.andWhere("ua.achievement_id = :achievementId", {
								achievementId: achievement.id,
							})
							.execute();
					}
				} else if (
					achievement.details.includes("Win") ||
					achievement.achievement_type === "win"
				) {
					const check = this.checkAchievement(userStats.win, achievement);
					if (check) {
						await this.userAchievementRepository
							.createQueryBuilder("ua")
							.update()
							.set({ obtiened_at: new Date() })
							.where("ua.user_id = :userId", { userId })
							.andWhere("ua.achievement_id = :achievementId", {
								achievementId: achievement.id,
							})
							.execute();
					}
				}
			}
		}
	}
}
