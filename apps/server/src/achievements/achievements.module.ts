import { Module } from "@nestjs/common";
import { AchievementsService } from "./achievements.service";
import { AchievementsController } from "./achievements.controller";
import { TypeOrmModule } from "@nestjs/typeorm";
import Achievement from "./entities/achievements.entity";
import UserAchievement from "./entities/user-achivements.entity";
import { User } from "../users/entities/user.entity";
import { UsersGameProfile } from "../games/entities/users-game-profile.entity";
import { ExplodingKittensAchievementChecker } from "./checkers/exploding-kittens-achievement-checker";
import { FootballChecker } from "./checkers/football-checker";
import { AchievementCheckerFactory } from "./checkers/achievement-checker-factory";
import { NotificationsModule } from "src/notifications/notifications.module";

const achievementsEntities = [
	Achievement,
	UserAchievement,
	User,
	UsersGameProfile,
];

@Module({
	imports: [TypeOrmModule.forFeature(achievementsEntities), NotificationsModule],
	controllers: [AchievementsController],
	providers: [
		AchievementsService,
		FootballChecker,
		ExplodingKittensAchievementChecker,
		AchievementCheckerFactory,
	],
	exports: [
		AchievementsService,
		ExplodingKittensAchievementChecker,
		AchievementCheckerFactory,
	],
})
export class AchievementsModule {}
