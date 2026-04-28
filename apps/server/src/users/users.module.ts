import { forwardRef, Module } from '@nestjs/common';
import { UsersService } from './users.service';
import { UsersController } from './users.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from './entities/user.entity';
import { UsersSessionGateway } from './users-session.gateway';
import { AuthModule } from '../auth/auth.module';
import { UsersSessionService } from './users-session.service';
import { AchievementsModule } from '../achievements/achievements.module';
import { GamesModule } from '../games/games.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([User]),
    forwardRef(() => AuthModule),
    AchievementsModule,
    GamesModule,
  ],
  controllers: [UsersController],
  providers: [UsersService, UsersSessionGateway, UsersSessionService],
  exports: [UsersService, UsersSessionService],
})
export class UsersModule {}
