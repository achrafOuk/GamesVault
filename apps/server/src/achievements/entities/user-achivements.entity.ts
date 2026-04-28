
import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, Unique } from "typeorm";
import { ExplodingKittensResults } from "../../games/entities/exploding-kittens-results.entity";
import Achievement from "./achievements.entity";
import { User } from "../../users/entities/user.entity";

@Entity('user_achievements')
@Unique(['achievement', 'user']) 
export default class UserAchievement
{
	@PrimaryGeneratedColumn()
	id: number;

	@Column({name: 'obtained_at', type: 'date', nullable: true, default: null})
    obtiened_at: Date | null;

    @Column({
        type:'int',
        nullable:false,
        default:0, 
    })
    counter: number;

    @ManyToOne(
		() => User,
		(user) => user.achievements,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "user_id" })
	user: User;


    @ManyToOne(
		() => Achievement,
		(achievement) => achievement.id,
	)
	@JoinColumn({ name: "achievement_id" })
	achievement: Achievement;

}