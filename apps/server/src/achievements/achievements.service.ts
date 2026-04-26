import { Injectable, NotFoundException } from '@nestjs/common';
import { Repository } from 'typeorm';
import Achievement, { AchievementType, GameName } from './entities/achievements.entity';
import { InjectRepository } from '@nestjs/typeorm';
import UserAchievement from './entities/user-achivements.entity';
import { User } from '../users/entities/user.entity';

interface AchievementSeed {
  description: string;
  counter: number;
  achievement_type: AchievementType;
  game_name: GameName;
}

@Injectable()
export class AchievementsService {
    constructor(
        @InjectRepository(Achievement)
        private achievements: Repository<Achievement>,
        @InjectRepository(UserAchievement)
        private userachievements: Repository<UserAchievement>,

        @InjectRepository(User)
        private user: Repository<User>,
    )
    {
    }

    // insert achievemnts inside the db
    async seedAchievements()
    {
        // await this.resetAchievemnts()
        const footballAchievements: Record<string, AchievementSeed> = {
            "First Match": {
                description: "Play 1 match.",
                counter: 1,
                game_name:"football",
                achievement_type:"progress"
            },
            "Getting Started": {
                description: "Play 3 matches.",
                counter: 3,

                game_name:"football",
                achievement_type:"progress"
            },
            "Veteran Player": {
                description: "Play 7 matches.",
                counter: 7,
                game_name:"football",
                achievement_type:"progress"
            },
            "First Win": {
                description: "Win 1 match.",
                counter: 1,
                game_name:"football",
                achievement_type:"win"

            },
            MVP: {
                description: "Get MVP one time.",
                counter: 1,
                game_name:"football",
                achievement_type:"progress"
            },
        };

        const explodingKittensAchievements: Record<string, AchievementSeed> = {
            "First match": {
                description: "Play 1 match of Exploding Kittens.",
                counter: 1,
                game_name:"exploding_kittens",
                achievement_type:"progress"
            },
            "Frequent Player": {
                description: "Play 5 matches of Exploding Kittens.",
                counter: 5,
                game_name:"exploding_kittens",
                achievement_type:"progress"
            },
            "First Victory": {
                description: "Win your first match of Exploding Kittens.",
                counter: 1,
                game_name:"exploding_kittens",
                achievement_type:"win"
            },
            
        };

        const allSeeds = {
            ...footballAchievements,
            ...explodingKittensAchievements,
        };

        await this.achievements
            .createQueryBuilder()
            .insert()
            .values(
                Object.entries(allSeeds).map(([name, seed]) => ({
                    name,
                    details: seed.description,
                    condition: seed.counter,
                    achievement_type: seed.achievement_type,
                    game_name: seed.game_name,
                })),
            )
            .orIgnore()
            .execute();
        // await this.insertUserAchievements();
        //const f_achievements = await this.achievements.find({});
    }

    async getUserAchievemnts(
        userId: number
    )
    {
        const user = this.user
        .findOne({
            where:{
                id:userId
            }
        })
        if (!user)
        {
            throw new NotFoundException('user does not exists');
        }
        // get the user's achievmemnt
        const result = await this.userachievements
        .createQueryBuilder('ua')
        .innerJoin(Achievement, 'a', 'a.id = ua.achievement_id')
        .select([
            'ua.id as id',
            'a.name as name',
            'a.details as details',
            'ua.obtiened_at as obtiened_at',
            'ua.counter as counter',
            'a.condition as condition',
        ])
        .addSelect([
            'case when ua.obtiened_at is not null then true else false end as owned'
        ])
        .where('ua.user_id = :userId', {userId})
        .getRawMany();
        return result;
    }

    // async insertUserAchievements()
    // {
    //     //
    //     const users = await this.user.find({});
    //     // for (const user of users)
    //     // {
    //     //     try
    //     //     {
    //     //         // await this.createUserAchievements(user.id);
    //     //     }
    //     //     catch {}
    //     // }
    // }


    async createUserAchievements(
        userId: number
    )
    {
        const user = await this.user.findOne({
            where:{
                id:userId
            }
        });
        if (!user) return ;
        const achievements = await this.achievements
        .find({});
        try
        {

        for (const achievement of achievements)
        {
            this.userachievements.save({
                achievement:achievement,
                user: user
            });
        }
        }
        catch {} 
    }

}
