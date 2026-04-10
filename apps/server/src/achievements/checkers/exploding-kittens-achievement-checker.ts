import { Injectable } from "@nestjs/common";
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
@Injectable()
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
		const stats = await this.userGameProfile.findOne({
			where: {
				user: { id: userId },
				gameType: GameType.EXPLODING_GAME,
			},
			select: ['statsId',"win", "loss", "played"],
		});
		console.log("[ExplodingKittensChecker] loadUserStats", { userId, stats });
		return stats;
	}

	async loadAchievements() {
		const list = await this.achievementRepository.find({
			where: { game_name: "exploding_kittens" },
		});
		console.log("[ExplodingKittensChecker] loadAchievements", {
			count: list.length,
			ids: list.map((a) => a.id),
		});
		return list;
	}

	private checkAchievement(count: number, achievement: Achievement): boolean {
		console.log("[ExplodingKittensChecker] checkAchievement", {
			count,
			condition: achievement.condition,
			achievementId: achievement.id,
			name: achievement.name,
			achievement_type: achievement.achievement_type,
			details: achievement.details,
		});
		if (achievement.achievement_type === "progress") {
			if (
				achievement.details.includes("Play") 
			) {
				const ok = count === achievement.condition;
				console.log("[ExplodingKittensChecker] checkAchievement progress Play/MVP ->", ok);
				return ok;
			}
		}
		const ok = count >= achievement.condition;

		console.log("[ExplodingKittensChecker] checkAchievement default path ->", ok);
		return ok;
	}
	async updateCounter(userId:number, achievementId: number, count:number)
	{
		await this.userAchievementRepository
		.createQueryBuilder()
		.update()
		.set({  counter: count })
		.where("user_id = :userId", { userId })
		.andWhere("achievement_id = :achievementId", {
			achievementId: achievementId,
		})
		.execute();
	}

	async checkAchievements(usersId: number[]): Promise<void> {
		console.log("[ExplodingKittensChecker] checkAchievements start", { usersId });
		const achievements = await this.loadAchievements();

		for (const userId of usersId) {
			const userStats = await this.loadUserStats(userId);
			if (!userStats) {
				console.log("[ExplodingKittensChecker] skip user — no EK game profile", {
					userId,
				});
				continue;
			}
			console.log('user stats:', userStats);

			const user = await this.userRepository.findOne({
				where: { id: userId },
			});
			if (!user)
			{
				console.log("[ExplodingKittensChecker] user not found", { userId });
				continue;
			}

			console.log("[ExplodingKittensChecker] evaluating user", {
				userId,
				nickname: user.nickname,
				played: userStats.played,
				win: userStats.win,
				achievementCount: achievements.length,
			});
			for (const achievement of achievements) {
				if (achievement.details.includes("Play")) {
					await this.updateCounter(userId, achievement.id, userStats.played);
					const check = this.checkAchievement(
						userStats.played,
						achievement,
					);
					console.log("[ExplodingKittensChecker] Play branch", {
						userId,
						achievementId: achievement.id,
						check,
					});
					// update counter
					if (check) {
						await this.userAchievementRepository
							.createQueryBuilder()
							.update()
							.set({ obtiened_at: new Date() })
							.where("user_id = :userId", { userId })
							.andWhere("achievement_id = :achievementId", {
								achievementId: achievement.id,
							})
							.execute();
							console.log("[ExplodingKittensChecker] granted", {
								nickname: user.nickname,
								achievement: achievement.name,
							});
					}
				} else if (
					achievement.details.includes("Win") ||
					achievement.achievement_type === "win"
				) {
					await this.updateCounter(userId, achievement.id, userStats.win);
					const check = this.checkAchievement(userStats.win, achievement);
					console.log("[ExplodingKittensChecker] Win branch", {
						userId,
						achievementId: achievement.id,
						check,
					});
					if (check) {
						await this.userAchievementRepository
							.createQueryBuilder()
							.update()
							.set({ obtiened_at: new Date() })
							.where("user_id = :userId", { userId })
							.andWhere("achievement_id = :achievementId", {
								achievementId: achievement.id,
							})
							.execute();
							console.log("[ExplodingKittensChecker] granted", {
								nickname: user.nickname,
								achievement: achievement.name,
							});
					}
				}
			}
		}
		console.log("[ExplodingKittensChecker] checkAchievements done");
	}
}
