import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { FriendsService } from './friends.service';
import { FriendsController } from './friends.controller';
import { Friend } from './entities/friend.entity';
import { UsersModule } from '../users/users.module';
import { BlocklistModule } from '../blocklist/blocklist.module';

@Module({
    imports: [
        TypeOrmModule.forFeature([Friend]),
        UsersModule,
        forwardRef(() => BlocklistModule),
    ],
    controllers: [FriendsController],
    providers: [FriendsService],
    exports: [FriendsService],
})
export class FriendsModule { }
