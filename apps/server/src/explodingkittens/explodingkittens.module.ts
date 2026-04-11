import { forwardRef, Module } from "@nestjs/common";
import { ExplodingkittensService } from "./explodingkittens.service";
// import { ExplodingkittensroomsService } from './explodingkittensrooms.service';
// import { GameOrchestratorService } from './services/game-orchestrator.service';
import { DeckServiceService } from "./services/deck-service.service";
import { TurnService } from "./services/turn.service";
import { PlayerAdapter } from "./services/player.adapter";
import { ExplodingkittendsGateway } from "./explodingkittends.gateway";
import { AuthModule } from "src/auth/auth.module";
import { UsersModule } from "src/users/users.module";
import { BroadcasterService } from "src/shared/broadcaster/broadcaster.service";
import { GamesModule } from "../games/games.module";
import { AchievementsModule } from "../achievements/achievements.module";

@Module({
	imports: [
		forwardRef(() => AuthModule),
		forwardRef(() => UsersModule),
		forwardRef(() => GamesModule),
		AchievementsModule,
	],
	providers: [
		ExplodingkittensService,
		DeckServiceService,
		TurnService,
		PlayerAdapter,
		BroadcasterService,
		ExplodingkittendsGateway,
	],
	exports: [ExplodingkittensService],
})
export class ExplodingkittensModule {}
