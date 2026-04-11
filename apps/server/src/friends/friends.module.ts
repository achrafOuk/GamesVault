import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { FriendsService } from './friends.service';
import { FriendsController } from './friends.controller';
import { FriendsGateway } from './friends.gateway';
import { Friend } from './entities/friend.entity';
import { UsersModule } from '../users/users.module';
import { AuthModule } from '../auth/auth.module';
import { BlocklistModule } from '../blocklist/blocklist.module';
import { NotificationsModule } from '../notifications/notifications.module';

@Module({
    imports: [
        TypeOrmModule.forFeature([Friend]),
        UsersModule,
        forwardRef(() => AuthModule),
        forwardRef(() => BlocklistModule),
        NotificationsModule,
    ],
    controllers: [FriendsController],
    providers: [FriendsService, FriendsGateway],
    exports: [FriendsService],
})
export class FriendsModule { }
