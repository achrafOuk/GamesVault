import { Module } from '@nestjs/common';
import { AchievementsService } from './achievements.service';
import { AchievementsController } from './achievements.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import Achievement from './entities/achievements.entity';
import UserAchievement from './entities/user-achivements.entity';

const achievementsEntities = [Achievement, UserAchievement];

@Module({
  imports: [TypeOrmModule.forFeature(achievementsEntities)],
  controllers: [AchievementsController],
  providers: [AchievementsService],
  exports: [AchievementsService],
})
export class AchievementsModule {}
