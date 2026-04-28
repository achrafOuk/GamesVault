import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { GamesService } from "./games.service";
import { GamesController } from "./games.controller";
import { FootballPlayerMatchStats } from "./entities/football-playeys-match-stats.entity";
import { ExplodingKittensResults } from "./entities/exploding-kittens-results.entity";
import { Matches } from "./entities/matches.entity";
import { GameRoom } from "./entities/game-room.entity";
import { UsersGameProfile } from "./entities/users-game-profile.entity";
import { FootballStats } from "./entities/football-stats.entity";
import { User } from "../users/entities/user.entity";
import { UserGameProfileService } from './user-game-profile.service';
import { NotificationsModule } from "src/notifications/notifications.module";

const gamesEntities = [
	FootballPlayerMatchStats,
	ExplodingKittensResults,
	Matches,
	GameRoom,
	UsersGameProfile,
	FootballStats,
	User,
];

@Module({
	imports: [TypeOrmModule.forFeature(gamesEntities), NotificationsModule],
	controllers: [GamesController],
	providers: [GamesService, UserGameProfileService],
	exports: [
		GamesService,
		UserGameProfileService,
		TypeOrmModule.forFeature(gamesEntities),
	],
})
export class GamesModule {}
