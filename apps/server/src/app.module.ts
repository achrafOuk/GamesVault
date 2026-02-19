import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { TypeOrmModule } from '@nestjs/typeorm';
import { databaseConfig } from './db/db';
import { UsersModule } from './users/users.module';
import { AuthModule } from './auth/auth.module';
import { FriendsModule } from './friends/friends.module';
import { BlocklistModule } from './blocklist/blocklist.module';
import { JwtAuthGuard } from './auth/guards/jwt-auth.guard';
import { GameModule } from './game/game.module';
import { MatchMakingModule } from './match-making/match-making.module';
import { ExplodingkittensService } from './explodingkittens/explodingkittens.service';
import { ExplodingkittendsGateway } from './explodingkittens/explodingkittends.gateway';

@Module({
  imports: [
    UsersModule,
    AuthModule,
    FriendsModule,
    BlocklistModule,
    MatchMakingModule,
    GameModule,
    TypeOrmModule.forRoot(databaseConfig),
  ],
  providers: [
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
    ExplodingkittensService,
    ExplodingkittendsGateway,
  ],
})
export class AppModule {}
