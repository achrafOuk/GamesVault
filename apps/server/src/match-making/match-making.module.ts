import { forwardRef, Module } from '@nestjs/common';
import { MatchMakingService } from './match-making.service';
import { MatchMakingController } from './match-making.controller';
import { UsersService } from 'src/users/users.service';
import { UsersModule } from 'src/users/users.module';

@Module({
  imports: [forwardRef(() => UsersModule)],
  controllers: [MatchMakingController],
  providers: [MatchMakingService, UsersService],
  exports: [MatchMakingService]
})

export class MatchMakingModule {}
