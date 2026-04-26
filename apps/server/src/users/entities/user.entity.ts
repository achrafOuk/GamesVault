import {
	Column,
	Entity,
	OneToMany,
	OneToOne,
	PrimaryGeneratedColumn,
} from "typeorm";
import { FootballPlayerMatchStats } from "../../games/entities/football-playeys-match-stats.entity";
import { ExplodingKittensResults } from "../../games/entities/exploding-kittens-results.entity";
import { Matches } from "../../games/entities/matches.entity";
import { UsersGameProfile } from "../../games/entities/users-game-profile.entity";
import { FootballStats } from "../../games/entities/football-stats.entity";
import UserAchievement from "../../achievements/entities/user-achivements.entity";

@Entity("users")
export class User {
	@PrimaryGeneratedColumn()
	id: number;

	@Column({ type: "varchar", length: 100, nullable: false })
	firstName: string;

	@Column({ type: "varchar", length: 100, nullable: false })
	lastName: string;

	@Column({ type: "varchar", length: 100, nullable: false, unique: true })
	email: string;

	@Column({ type: "varchar", length: 50, nullable: true, unique: true })
	nickname: string;

	@Column({ type: "varchar", length: 255, nullable: true, select: false })
	password: string;

	@Column({ type: "varchar", length: 200, nullable: true })
	quote: string;

	@Column({
		type: "text",
		optional: true,
		nullable: true,
		default:
			"https://static.vecteezy.com/system/resources/thumbnails/003/337/584/small/default-avatar-photo-placeholder-profile-icon-vector.jpg",
	})
	profilePic: string;

	@Column({ type: "boolean", default: false })
	isOnline: boolean;

	@Column({ type: "boolean", default: false })
	isTwoFaEnabled: boolean;
	@Column({ type: "varchar", length: 255, nullable: true, unique: true })
	googleId: string | null;
	// relationships

	@Column({ type: "varchar", length: 255, nullable: true, select: false })
	twoFaSecret: string;

	@OneToMany(
		() => UsersGameProfile,
		(profile) => profile.user,
	)
	gameProfiles: UsersGameProfile[];

	@OneToOne(
		() => FootballStats,
		(stats) => stats.user,
	)
	footballStats: FootballStats;

	@OneToMany(
		() => FootballPlayerMatchStats,
		(stats) => stats.user,
	)
	football_player_stats: FootballPlayerMatchStats[];

	@OneToMany(
		() => ExplodingKittensResults,
		(result) => result.user,
	)
	ek_player_stats: ExplodingKittensResults;

	@OneToMany(
		() => Matches,
		(match) => match.mvp,
	)
	mvpMatches: Matches[];

	@OneToMany(
		() => UserAchievement,
		(achievement) => achievement.user,
	)
	achievements: UserAchievement[];
}
