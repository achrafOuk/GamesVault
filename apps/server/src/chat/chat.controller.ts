import {
    Controller,
    Get,
    Post,
    Patch,
    Param,
    Body,
    Query,
    ParseIntPipe,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags, ApiOperation, ApiQuery, ApiOkResponse, ApiParam } from '@nestjs/swagger';
import { ChatService } from './chat.service';
import { SendMessageDto } from './dto/send-message.dto';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { UserChatDto } from './dto/user-chats-response.dto';
import { ChatResponseDto } from './dto/chat-response.dto';
import { ChatMessagesResponseDto } from './dto/chat-messages-response.dto';
import { MessageResponseDto } from './dto/message-response.dto';
import { MarkReadResponseDto } from './dto/mark-read-response.dto';

@ApiTags('chat')
@ApiBearerAuth()
@Controller('chat')
export class ChatController {
    constructor(private readonly chatService: ChatService) { }

    @Get()
    @ApiOperation({ summary: 'Get all chats for the current user' })
    @ApiOkResponse({ type: [UserChatDto] })
    async getUserChats(@CurrentUser() user: { id: number }) {
        return this.chatService.getUserChats(user.id);
    }

    @Post('start/:userId')
    @ApiOperation({ summary: 'Start or get an existing chat with a user' })
    @ApiOkResponse({ type: ChatResponseDto })
    @ApiParam({ name: 'userId', description: 'ID of the other user', type: Number })
    async startChat(
        @CurrentUser() user: { id: number },
        @Param('userId', ParseIntPipe) userId: number,
    ) {
        return this.chatService.getOrCreateChat(user.id, userId);
    }

    @Get(':chatId/messages')
    @ApiOperation({ summary: 'Get messages for a chat' })
    @ApiQuery({ name: 'page', required: false, type: Number })
    @ApiQuery({ name: 'limit', required: false, type: Number })
    @ApiOkResponse({ type: ChatMessagesResponseDto })
    async getChatMessages(
        @CurrentUser() user: { id: number },
        @Param('chatId', ParseIntPipe) chatId: number,
        @Query('page') page = 1,
        @Query('limit') limit = 50,
    ) {
        return this.chatService.getChatMessages(chatId, user.id, +page, +limit);
    }

    @Post(':chatId/messages')
    @ApiOperation({ summary: 'Send a message in a chat' })
    @ApiOkResponse({ type: MessageResponseDto })
    async sendMessage(
        @CurrentUser() user: { id: number },
        @Param('chatId', ParseIntPipe) chatId: number,
        @Body() dto: SendMessageDto,
    ) {
        return this.chatService.sendMessage(chatId, user.id, dto.message);
    }

    @Patch(':chatId/read')
    @ApiOperation({ summary: 'Mark all messages in a chat as read' })
    @ApiOkResponse({ type: MarkReadResponseDto })
    async markAsRead(
        @CurrentUser() user: { id: number },
        @Param('chatId', ParseIntPipe) chatId: number,
    ) {
        return this.chatService.markMessagesAsRead(chatId, user.id);
    }
}
