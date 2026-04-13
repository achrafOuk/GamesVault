import { Controller, Get, Post, Delete, Body, Param, ParseIntPipe } from '@nestjs/common';
import { BlocklistService } from './blocklist.service';
import { BlockUserDto } from './dto/block-user.dto';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { ApiBearerAuth } from '@nestjs/swagger';

@Controller('blocklist')
@ApiBearerAuth()
export class BlocklistController {
    constructor(private readonly blocklistService: BlocklistService) { }

    @Post()
    blockUser(
        @CurrentUser() user: { id: number },
        @Body() blockUserDto: BlockUserDto,
    ) {
        return this.blocklistService.blockUser(user.id, blockUserDto.blocked_user_id);
    }

    @Delete(':id')
    unblockUser(
        @CurrentUser() user: { id: number },
        @Param('id', ParseIntPipe) blockedUserId: number,
    ) {
        return this.blocklistService.unblockUser(user.id, blockedUserId);
    }

    @Get()
    getBlockedUsers(@CurrentUser() user: { id: number }) {
        return this.blocklistService.getBlockedUsers(user.id);
    }
}
