import { Module } from "@nestjs/common";
import { APP_GUARD } from "@nestjs/core";
import { TypeOrmModule } from "@nestjs/typeorm";
import { databaseConfig } from "./db/db";
import { UsersModule } from "./users/users.module";
import { AuthModule } from "./auth/auth.module";
import { FriendsModule } from "./friends/friends.module";
import { JwtAuthGuard } from "./auth/guards/jwt-auth.guard";
import { GameModule } from "./game/game.module";
import { MatchMakingModule } from "./match-making/match-making.module";
import { NotificationsModule } from "./notifications/notifications.module";
import { ChatModule } from "./chat/chat.module";
import { GamesModule } from "./games/games.module";
import { AchievementsModule } from "./achievements/achievements.module";
import { ConfigModule, ConfigService } from "@nestjs/config";
import { AppService } from "./app.service";
import { OnModuleInit } from "@nestjs/common";
import { ChatService } from "./chat/chat.service";
import { ThrottlerModule } from "@nestjs/throttler";


@Module({
	imports: [
		ConfigModule.forRoot({
			isGlobal: true,
		}),
		UsersModule,
		AuthModule,
		FriendsModule,
		MatchMakingModule,
		GameModule,
		NotificationsModule,
		ChatModule,
		TypeOrmModule.forRootAsync({
			imports: [ConfigModule],
			inject: [ConfigService],
			useFactory: databaseConfig
		}),
		GamesModule,
		AchievementsModule,
		ThrottlerModule.forRoot({
			throttlers: [
				{
					ttl: 1000,
					limit: 5,
				},
				{
					ttl: 60 * 1000,
					limit: 100,
				}
			]
		})
	],
	providers: [
		{
			provide: APP_GUARD,
			useClass: JwtAuthGuard,
		},
		AppService,
		// ChatService,
	],
})
export class AppModule implements OnModuleInit {
	constructor(private readonly appService: AppService) {}

	async onModuleInit() {
		await this.appService.onModuleInit();
	}
}
