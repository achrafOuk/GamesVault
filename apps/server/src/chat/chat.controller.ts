import {  Controller, Get, Param, Post } from '@nestjs/common';
import { ChatService } from './chat.service';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { User } from '../users.fake/users.service';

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


  @Get('')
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


}
