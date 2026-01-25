import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { TypeOrmModule } from '@nestjs/typeorm';
import { databaseConfig } from './db/db';
import { UsersModule } from './users/users.module';
import { AuthModule } from './auth/auth.module';
import { FriendsModule } from './friends/friends.module';
import { BlocklistModule } from './blocklist/blocklist.module';
import { JwtAuthGuard } from './auth/guards/jwt-auth.guard';
import { GameGateway } from './game/game.gateway';
import { GameService } from './game/game.service';
import { MatchMakingModule } from './match-making/match-making.module';

@Module({
  imports: [
    UsersModule,
    AuthModule,
    FriendsModule,
    BlocklistModule,
    MatchMakingModule,
    TypeOrmModule.forRoot(databaseConfig),
  ],
  providers: [
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
    GameGateway,
    GameService,
  ],
})
export class AppModule {}
