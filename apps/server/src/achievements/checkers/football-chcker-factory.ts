import { Repository } from "typeorm";
// import { User } from "../../explodingkittens/explodingkittens.service";
import { IachievementChecker } from "./iachievement-checker";
import { InjectRepository } from "@nestjs/typeorm";
import UserAchievement from "../entities/user-achivements.entity";
import { UsersGameProfile } from "../../games/entities/users-game-profile.entity";
import Achievement from "../entities/achievements.entity";
import { User } from "../../users.fake/entities/user.entity";

export class FootballChckerFactory implements IachievementChecker{
    // load user stats
    // load the achievements
    constructor(
		@InjectRepository(User)
        private userRiposotory: Repository<User>,


        @InjectRepository(Achievement)
        private achievementRiposotory: Repository<Achievement>,

        @InjectRepository(UserAchievement)
        private userAchievemntRiposotory: Repository<UserAchievement>,
        @InjectRepository(UsersGameProfile)
        private userGameProfile: Repository<UsersGameProfile>,
    )
    { }

    async loadUserStats(userId: number): Promise<UsersGameProfile | null>
    {
        const user =  await this.userRiposotory
        .findOne({
            where:{
                id: userId
            }

        })
        if (user == null) return null;
        const result = await this.userGameProfile
        .findOne({
            where:{
                user:user
            },
            select:['win', 'loss', 'played']

        });
        return result;
    }

    async loadAchievements()
    {
        const results = await this
        .achievementRiposotory
        .find({
            where:{
                game_name:"exploding_kittens"
            }
        });
        return results;
    }


    private checkAchievement(count: number, achievement: Achievement)
    {
        if (achievement.achievement_type === 'progress')
        {
            if (achievement.details.includes('Play') || achievement.details.includes('MVP'))
            {
                return count === achievement.condition;
            }
        }

        return count === achievement.condition;
    }

    async checkAchievements(usersId: number[])
    {
        // load achievemnts
        const achievements =  await this.loadAchievements();

        for (const userId of usersId)
        {
            const userStats = await this.loadUserStats(userId);
            if (!userStats) continue;
            const user = await this.userRiposotory.findOne({
                where:{
                    id:userId
                }
            });
            // for compiler onyl, should never happend
            if (!user) continue;
            for (const achievement of achievements)
            {
                // checkAchievement
                if (achievement.details.includes('Play'))
                {
                    const check = this.checkAchievement(userStats.played, achievement);
                    if (check)
                    {
                        await this.userAchievemntRiposotory
                        .createQueryBuilder('ua')
                        .update()
                        .set({
                            obtiened_at: new Date()
                        })
                        .where('ua.user_id = :userId', {userId})
                    }

                }
                else if (achievement.details.includes('Win'))
                {

                    const check = this.checkAchievement(userStats.win, achievement);
                    if (check)
                    {
                        await this.userAchievemntRiposotory
                        .createQueryBuilder('ua')
                        .update()
                        .set({
                            obtiened_at: new Date()
                        })
                        .where('ua.user_id = :userId', {userId})
                        .andWhere("ua.achievement_id = :achievementId", {
                            achievementId: achievement.id,
                        })
                        .execute();
                    }

                }
                console.log('achievement:', achievement.name);
            }
        }

    }
}
