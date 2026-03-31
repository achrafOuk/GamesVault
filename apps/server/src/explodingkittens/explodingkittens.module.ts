import { Module } from "@nestjs/common";
import { ExplodingkittensService } from "./explodingkittens.service";
// import { ExplodingkittensroomsService } from './explodingkittensrooms.service';
// import { GameOrchestratorService } from './services/game-orchestrator.service';
import { DeckServiceService } from "./services/deck-service.service";
import { TurnService } from "./services/turn.service";
import { PlayerAdapter } from "./services/player.adapter";

@Module({
	providers: [
		ExplodingkittensService,
		DeckServiceService,
		TurnService,
		PlayerAdapter,
	],
	exports: [ExplodingkittensService],
})
export class ExplodingkittensModule {}
