import {  Body, Controller, Get, Param, ParseIntPipe, Post } from '@nestjs/common';
import { ChatService } from './chat.service';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { User } from '../users.fake/users.service';
import { Chat } from './entity/chat.entity';
import { ApiBody, ApiCreatedResponse, ApiNotFoundResponse, ApiOkResponse, ApiOperation, ApiParam, ApiUnauthorizedResponse } from '@nestjs/swagger';
import { SendMessageDto } from './dto/send-message.dto';

@Controller('chat')
export class ChatController {
  constructor(private readonly chatService: ChatService) { }

  @Post('/contact/:userid')
  createNewConversation(
    @CurrentUser() user: Pick<User, 'id'>,
    @Param('userid') userid: number,
  ) {
    return this.chatService.createNewConversation(user, userid);
  }


  @Get('/contacts')
  async getContacts(
    @CurrentUser() user: Pick<User, 'id'>,
  )
  {
    return this.chatService.getContacts(user);
  }

  @Get('/contact/:chatId')
  async getChatContact(
    @CurrentUser() user: Pick<User, 'id'>,
    @Param('chatId') chatId: number,
  )
  {
    return this.chatService.getChatContact(user, chatId);
  }


  @Get('/messages/:chatId')
  async getChatMessage(
    @CurrentUser() user: Pick<User, 'id'>,
    @Param('chatId') chatid: number,
  )
  {
    return this.chatService.getChatMessage(user, chatid);
  }


  @Post('/messages/:chatId')
  @ApiOperation({ summary: 'Send a message to a chat' })
  @ApiParam({
    name: 'chatId',
    type: Number,
    description: 'Conversation id',
    example: 1,
  })
  @ApiBody({ type: SendMessageDto })
  @ApiCreatedResponse({ description: 'Message sent successfully' })
  @ApiNotFoundResponse({ description: 'Conversation does not exist or user is not a member' })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  async sendMessage(
    @CurrentUser() user: Pick<User, 'id'>,
    @Param('chatId', ParseIntPipe) chatid: number,
    @Body() message: SendMessageDto
  )
  {
    return this.chatService.sendMessage(user, chatid, message);
  }



}
