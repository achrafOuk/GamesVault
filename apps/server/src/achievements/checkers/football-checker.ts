import { Injectable } from "@nestjs/common";
import { Repository } from "typeorm";
import { IachievementChecker } from "./iachievement-checker";
import { InjectRepository } from "@nestjs/typeorm";
import UserAchievement from "../entities/user-achivements.entity";
import { UsersGameProfile } from "../../games/entities/users-game-profile.entity";
import Achievement from "../entities/achievements.entity";
import { User } from "../../users/entities/user.entity";
import { GameType } from "src/games/entities/game-type.enum";

@Injectable()
export class FootballChecker implements IachievementChecker {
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

    async loadUserStats(userId: number, gameType: GameType): Promise<UsersGameProfile | null>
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
                user:user,
                gameType: gameType
            },
            select:['statsId','win', 'loss', 'played']

        });
        return result;
    }

    async loadAchievements()
    {
        const results = await this
        .achievementRiposotory
        .find({
            where:{
                game_name:"football"
            }
        });
        return results;
    }


    private checkAchievement(count: number, achievement: Achievement)
    {

        return count >= achievement.condition;
        // if (achievement.achievement_type === 'progress')
        // {
        //     if (achievement.details.includes('Play') || achievement.details.includes('MVP'))
        //     {
        //         return count === achievement.condition;
        //     }
        // }

        // return count === achievement.condition;
    }

    async updateCounter(userId:number, achievementId: number, count:number)
	{
		
		await this.userAchievemntRiposotory
		.createQueryBuilder()
		.update()
		.set({  counter: count })
		.where("user_id = :userId", { userId })
		.andWhere("achievement_id = :achievementId", {
			achievementId: achievementId,
		})
		.execute();
	}

    async checkAchievements(usersId: number[])
    {
        // load achievemnts
        const achievements =  await this.loadAchievements();
       
        for (const userId of usersId)
        {
            const userStats = await this.loadUserStats(userId, GameType.FOOTBALL);
            if (!userStats) continue;
            const user = await this.userRiposotory.findOne({
                where:{
                    id:userId
                }
            });
            // for compiler only, should never happend
            if (!user) continue;
            for (const achievement of achievements)
            {
                // checkAchievement
                console.log('userStats data:', userStats.played, userStats.win);
                const stat = (achievement.details.includes('Play')) ? userStats.played  : userStats.win;
                 console.log('achievements data:', stat,  achievement.condition, userId);
                if (stat <= achievement.condition)
				{
                    // update progress 
					await this.updateCounter(userId, achievement.id, stat);
				}
                const check = this.checkAchievement(stat, achievement);
                if (check)
                {
                    await this.userAchievemntRiposotory
                    .createQueryBuilder()
                    .update()
                    .set({
                        obtiened_at: new Date()
                    })
                    .where('user_id = :userId', {userId})
                    .execute();

                    
                }

                // if (achievement.details.includes('Play'))
                // {
                //     const check = this.checkAchievement(userStats.played, achievement);
                //     if (check)
                //     {
                //         await this.userAchievemntRiposotory
                //         .createQueryBuilder()
                //         .update()
                //         .set({
                //             obtiened_at: new Date()
                //         })
                //         .where('user_id = :userId', {userId})
                //     }
                // }
                // else if (achievement.details.includes('Win'))
                // {

                //     const check = this.checkAchievement(userStats.win, achievement);
                //     if (check)
                //     {
                //         await this.userAchievemntRiposotory
                //         .createQueryBuilder()
                //         .update()
                //         .set({
                //             obtiened_at: new Date()
                //         })
                //         .where('user_id = :userId', {userId})
                //         .andWhere("achievement_id = :achievementId", {
                //             achievementId: achievement.id,
                //         })
                //         .execute();
                //     }

                // }
            }
        }

    }
}
