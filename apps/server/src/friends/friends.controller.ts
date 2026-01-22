import { Controller, Get, Post, Delete, Body, Param, ParseIntPipe } from '@nestjs/common';
import { FriendsService } from './friends.service';
import { SendFriendRequestDto } from './dto/send-friend-request.dto';
import { AcceptFriendRequestDto } from './dto/accept-friend-request.dto';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { ApiBearerAuth } from '@nestjs/swagger';

@Controller('friends')
@ApiBearerAuth()
export class FriendsController {
    constructor(private readonly friendsService: FriendsService) { }

    @Post('request')
    sendFriendRequest(
        @CurrentUser() user: { userId: number },
        @Body() sendFriendRequestDto: SendFriendRequestDto,
    ) {
        return this.friendsService.sendFriendRequest(user.userId, sendFriendRequestDto.friend_id);
    }

    @Post('accept')
    acceptFriendRequest(
        @CurrentUser() user: { userId: number },
        @Body() acceptFriendRequestDto: AcceptFriendRequestDto,
    ) {
        return this.friendsService.acceptFriendRequest(user.userId, acceptFriendRequestDto.user_id);
    }

    @Post('reject/:id')
    rejectFriendRequest(
        @CurrentUser() user: { userId: number },
        @Param('id', ParseIntPipe) requesterId: number,
    ) {
        return this.friendsService.rejectFriendRequest(user.userId, requesterId);
    }

    @Delete(':id')
    removeFriend(
        @CurrentUser() user: { userId: number },
        @Param('id', ParseIntPipe) friendId: number,
    ) {
        return this.friendsService.removeFriend(user.userId, friendId);
    }

    @Get()
    getFriends(@CurrentUser() user: { userId: number }) {
        return this.friendsService.getFriends(user.userId);
    }

    @Get('pending')
    getPendingRequests(@CurrentUser() user: { userId: number }) {
        return this.friendsService.getPendingRequests(user.userId);
    }

    @Get('sent')
    getSentRequests(@CurrentUser() user: { userId: number }) {
        return this.friendsService.getSentRequests(user.userId);
    }
}
