import { GameType } from "src/games/entities/game-type.enum";
import { User } from "../../explodingkittens/explodingkittens.service";
import { UsersGameProfile } from "../../games/entities/users-game-profile.entity";

export interface IachievementChecker {
	loadUserStats(usersId: User["id"], gameType: GameType): Promise<UsersGameProfile | null>;
	// checkUserAchievements(usersId: User["id"]): Promise<void>;
	loadAchievements(): Promise<any>;
	checkAchievements(usersId: User["id"][]): Promise<void>;
}
