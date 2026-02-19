import { Module } from '@nestjs/common';
import { ExplodingkittensService } from './explodingkittens.service';
// import { ExplodingkittensroomsService } from './explodingkittensrooms.service';

@Module({
  providers: [ExplodingkittensService],
  exports: [ExplodingkittensService],
})
export class ExplodingkittensModule {}