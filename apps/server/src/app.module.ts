import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { databaseConfig } from './db/db';
import { UsersModule } from './users/users.module';
import { AuthModule } from './auth/auth.module';
import { FriendsModule } from './friends/friends.module';
import { BlocklistModule } from './blocklist/blocklist.module';
import { JwtAuthGuard } from './auth/guards/jwt-auth.guard';
import { GameModule } from './game/game.module';
import { MatchMakingModule } from './match-making/match-making.module';
import { NotificationsModule } from './notifications/notifications.module';
import { ChatModule } from './chat/chat.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    UsersModule,
    AuthModule,
    FriendsModule,
    BlocklistModule,
    MatchMakingModule,
    GameModule,
    NotificationsModule,
    ChatModule,
    TypeOrmModule.forRoot(databaseConfig),
  ],
  providers: [
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
  ],
})
export class AppModule {}
