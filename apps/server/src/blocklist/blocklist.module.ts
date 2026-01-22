import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BlocklistService } from './blocklist.service';
import { BlocklistController } from './blocklist.controller';
import { Blocklist } from './entities/blocklist.entity';
import { UsersModule } from '../users/users.module';
import { FriendsModule } from '../friends/friends.module';

@Module({
    imports: [
        TypeOrmModule.forFeature([Blocklist]),
        UsersModule,
        forwardRef(() => FriendsModule),
    ],
    controllers: [BlocklistController],
    providers: [BlocklistService],
    exports: [BlocklistService],
})
export class BlocklistModule { }
