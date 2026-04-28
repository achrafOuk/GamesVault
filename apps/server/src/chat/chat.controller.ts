import { Body, Controller, Get, Param, ParseIntPipe, Post, Query } from '@nestjs/common';
import { ChatService } from './chat.service';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { ApiBody, ApiCreatedResponse, ApiNotFoundResponse, ApiOkResponse, ApiOperation, ApiParam, ApiQuery, ApiUnauthorizedResponse } from '@nestjs/swagger';
import { SendMessageDto } from './dto/send-message.dto';
import { CreateConversationResponseDto } from './dto/create-conversation-response.dto';
import { ChatContactResponseDto } from './dto/chat-contact-response.dto';
import { SendMessageResponseDto } from './dto/send-message-response.dto';
import { PaginatedContactsResponseDto, PaginatedChatMessagesResponseDto } from './dto/paginated-chat-responses.dto';
import { PaginationQueryDto } from '../games/dto/pagination-meta.dto';
import { PaginatedContact } from './dto/paginated-contact.dto';
import { User } from 'src/users/entities/user.entity';

@Controller('chat')
export class ChatController {
  constructor(private readonly chatService: ChatService) { }

  @Post('/contact/:userid')
  @ApiOperation({ summary: 'Create a new direct conversation with a user' })
  @ApiParam({
    name: 'userid',
    type: Number,
    description: 'Target user id',
    example: 5,
  })
  @ApiOkResponse({
    description: 'Conversation created successfully (empty payload)',
    type: CreateConversationResponseDto,
  })
  // @ApiNotFoundResponse({ description: 'User not found' })
  // @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  createNewConversation(
    @CurrentUser() user: Pick<User, 'id'>,
    @Param('userid', ParseIntPipe) userid: number,
  ) {
    return this.chatService.createNewConversation(user, userid);
  }


  @Get('/contacts')
  @ApiOperation({
    summary: 'Get current user chat contacts',
    description: 'Paginated list ordered by latest message activity. Use `page` and `limit` (defaults: page=1, limit=20; max limit=100).',
  })
  @ApiOkResponse({
    description: 'Contacts page with pagination metadata',
    type: PaginatedContactsResponseDto,
  })
  @ApiQuery({
    name: 'page',
    required: false,
    type: Number,
    description: 'Page number (1-based), default 1',
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    type: Number,
    description: 'Page size, default 20, max 100',
  })
  @ApiQuery({
    name: 'search',
    required: false,
    type: String,
    description: 'Search contacts by nickname, first name, or last name',
  })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  async getContacts(
    @CurrentUser() user: Pick<User, 'id'>,
    @Query() query: PaginatedContact,
  )
  {
    return this.chatService.getContacts(user, query);
  }

  @Get('/contact/:chatId')
  @ApiOperation({ summary: 'Get a contact details by conversation id' })
  @ApiParam({
    name: 'chatId',
    type: Number,
    description: 'Conversation id',
    example: 1,
  })
  @ApiOkResponse({
    description: 'Contact fetched successfully',
    type: ChatContactResponseDto,
  })
  @ApiNotFoundResponse({ description: 'Conversation does not exist or user is not a member' })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  async getChatContact(
    @CurrentUser() user: Pick<User, 'id'>,
    @Param('chatId', ParseIntPipe) chatId: number,
  )
  {
    return this.chatService.getChatContact(user, chatId);
  }


  @Get('/messages/:chatId')
  @ApiOperation({
    summary: 'Get messages for a conversation',
    description: 'Paginated messages in chronological order (oldest first in each page). Use `page` and `limit` (defaults: page=1, limit=20; max limit=100).',
  })
  @ApiParam({
    name: 'chatId',
    type: Number,
    description: 'Conversation id',
    example: 1,
  })
  @ApiOkResponse({
    description: 'Messages page with pagination metadata',
    type: PaginatedChatMessagesResponseDto,
  })
  @ApiQuery({
    name: 'page',
    required: false,
    type: Number,
    description: 'Page number (1-based), default 1',
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    type: Number,
    description: 'Page size, default 20, max 100',
  })
  @ApiNotFoundResponse({ description: 'Conversation does not exist or user is not a member' })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  async getChatMessage(
    @CurrentUser() user: Pick<User, 'id'>,
    @Param('chatId', ParseIntPipe) chatid: number,
    @Query() query: PaginationQueryDto,
  )
  {
    return this.chatService.getChatMessage(user, chatid, query);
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
  @ApiCreatedResponse({
    description: 'Message sent successfully',
    type: SendMessageResponseDto,
  })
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
