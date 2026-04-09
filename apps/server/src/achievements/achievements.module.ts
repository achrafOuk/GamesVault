import { forwardRef, Module } from "@nestjs/common";
import { AchievementsService } from "./achievements.service";
import { AchievementsController } from "./achievements.controller";
import { TypeOrmModule } from "@nestjs/typeorm";
import Achievement from "./entities/achievements.entity";
import UserAchievement from "./entities/user-achivements.entity";
import { UsersModule } from "../users.fake/users.module";
import { User } from "../users/entities/user.entity";

const achievementsEntities = [Achievement, UserAchievement, User];

@Module({
	imports: [TypeOrmModule.forFeature(achievementsEntities)],
	controllers: [AchievementsController],
	providers: [AchievementsService],
	exports: [AchievementsService],
})
export class AchievementsModule {}
