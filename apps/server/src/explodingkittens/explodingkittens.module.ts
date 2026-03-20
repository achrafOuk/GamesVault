import { Module } from '@nestjs/common';
import { ExplodingkittensService } from './explodingkittens.service';
// import { ExplodingkittensroomsService } from './explodingkittensrooms.service';
// import { GameOrchestratorService } from './services/game-orchestrator.service';

@Module({
  providers: [ExplodingkittensService],
  exports: [ExplodingkittensService],
})
export class ExplodingkittensModule {}