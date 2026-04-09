import { Module } from "@nestjs/common";
import { AchievementsService } from "./achievements.service";
import { AchievementsController } from "./achievements.controller";
import { TypeOrmModule } from "@nestjs/typeorm";
import Achievement from "./entities/achievements.entity";
import UserAchievement from "./entities/user-achivements.entity";
import { User } from "../users/entities/user.entity";
import { UsersGameProfile } from "../games/entities/users-game-profile.entity";
import { ExplodingKittensAchievementChecker } from "./checkers/exploding-kittens-achievement-checker";

const achievementsEntities = [
	Achievement,
	UserAchievement,
	User,
	UsersGameProfile,
];

@Module({
	imports: [TypeOrmModule.forFeature(achievementsEntities)],
	controllers: [AchievementsController],
	providers: [AchievementsService, ExplodingKittensAchievementChecker],
	exports: [AchievementsService, ExplodingKittensAchievementChecker],
})
export class AchievementsModule {}
