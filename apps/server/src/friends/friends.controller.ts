import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  ParseIntPipe,
} from '@nestjs/common';
import { FriendsService } from './friends.service';
import { SendFriendRequestDto } from './dto/send-friend-request.dto';
import { AcceptFriendRequestDto } from './dto/accept-friend-request.dto';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { ApiBearerAuth, ApiOkResponse } from '@nestjs/swagger';
import { UserDto } from '../users/dto/user.dto';

@Controller('friends')
@ApiBearerAuth()
export class FriendsController {
  constructor(private readonly friendsService: FriendsService) {}

  @Post('request')
  sendFriendRequest(
    @CurrentUser() user: { id: number },
    @Body() sendFriendRequestDto: SendFriendRequestDto,
  ) {
    return this.friendsService.sendFriendRequest(
      user.id,
      sendFriendRequestDto.friend_id,
    );
  }

  @Post('accept')
  acceptFriendRequest(
    @CurrentUser() user: { id: number },
    @Body() acceptFriendRequestDto: AcceptFriendRequestDto,
  ) {
    return this.friendsService.acceptFriendRequest(
      user.id,
      acceptFriendRequestDto.user_id,
    );
  }

  @Post('reject')
  rejectFriendRequest(
    @CurrentUser() user: { id: number },
    @Body() acceptFriendRequestDto: AcceptFriendRequestDto,
  ) {
    return this.friendsService.rejectFriendRequest(
      user.id,
      acceptFriendRequestDto.user_id,
    );
  }

  @Delete(':id')
  removeFriend(
    @CurrentUser() user: { id: number },
    @Param('id', ParseIntPipe) friendId: number,
  ) {
    return this.friendsService.removeFriend(user.id, friendId);
  }

  @Get()
  @ApiOkResponse({ type: [UserDto] })
  getFriends(@CurrentUser() user: { id: number }) {
    return this.friendsService.getFriends(user.id);
  }

  @Get('pending')
  @ApiOkResponse({ type: [UserDto] })
  getPendingRequests(@CurrentUser() user: { id: number }) {
    return this.friendsService.getPendingRequests(user.id);
  }

  @Get('sent')
  getSentRequests(@CurrentUser() user: { id: number }) {
    return this.friendsService.getSentRequests(user.id);
  }
}
