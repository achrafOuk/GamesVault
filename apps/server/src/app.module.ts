import { Module } from "@nestjs/common";
import { APP_GUARD } from "@nestjs/core";
import { TypeOrmModule } from "@nestjs/typeorm";
import { databaseConfig } from "./db/db";
import { UsersModule } from "./users/users.module";
import { AuthModule } from "./auth/auth.module";
import { FriendsModule } from "./friends/friends.module";
import { BlocklistModule } from "./blocklist/blocklist.module";
import { JwtAuthGuard } from "./auth/guards/jwt-auth.guard";
import { GameModule } from "./game/game.module";
import { MatchMakingModule } from "./match-making/match-making.module";
import { ExplodingkittendsGateway } from "./explodingkittens/explodingkittends.gateway";
import { WsGuardGuard } from "./auth/guards/ws-guard.guard";
import { ExplodingkittensModule } from "./explodingkittens/explodingkittens.module";
// import { WsGuard } from "./auth/guards/ws.guard";
import { BroadcasterService } from './shared/broadcaster/broadcaster.service';

@Module({
	imports: [
		UsersModule,
		AuthModule,
		FriendsModule,
		BlocklistModule,
		MatchMakingModule,
		GameModule,
		ExplodingkittensModule,
		TypeOrmModule.forRoot(databaseConfig),
	],
	providers: [
		{
			provide: APP_GUARD,
			useClass: JwtAuthGuard,
		},
		ExplodingkittendsGateway,
		WsGuardGuard,
		BroadcasterService,
	],
})
export class AppModule {}
