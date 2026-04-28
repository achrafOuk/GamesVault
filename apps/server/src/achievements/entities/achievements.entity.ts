import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from "typeorm";
import UserAchievement from "./user-achivements.entity";

export type GameName = 'football' | 'exploding_kittens';
export type AchievementType = 'progress' | 'win';

@Entity('achievements')
export default class Achievement
{
	@PrimaryGeneratedColumn()
	id: number;

	@Column({ type: "varchar", length: 100, nullable: false, unique: true })
    name: string;

	@Column({ type: "varchar", length: 100, nullable: false })
    details: string;


    @Column()
    condition: number;


    @Column({ type: 'varchar', length: 50, default: 'progress' })
    achievement_type: AchievementType;

    @Column({ type: 'varchar', length: 50 })
    game_name: GameName;

    @OneToMany(
        () => UserAchievement,
        (userachievement) => userachievement.achievement
    )
    userachievements: UserAchievement[];
	
}