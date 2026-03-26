import {
    WebSocketGateway,
    WebSocketServer,
    SubscribeMessage,
    OnGatewayConnection,
    OnGatewayDisconnect,
    ConnectedSocket,
    MessageBody,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { JwtService } from '@nestjs/jwt';
import { ChatService } from './chat.service';

@WebSocketGateway({
    cors: {
        origin: process.env.CORS_ORIGIN || 'http://localhost:3001',
        credentials: true,
    },
    namespace: '/chat',
})
export class ChatGateway implements OnGatewayConnection, OnGatewayDisconnect {
    @WebSocketServer()
    server: Server;

    // Track which users are in which sockets
    private userSockets = new Map<number, Set<string>>();

    constructor(
        private readonly chatService: ChatService,
        private readonly jwtService: JwtService,
    ) { }

    async handleConnection(client: Socket) {
        try {
            const token =
                client.handshake.auth?.token ||
                client.handshake.headers?.authorization?.replace('Bearer ', '');

            if (!token) {
                client.disconnect();
                return;
            }

            const payload = this.jwtService.verify(token);
            client.data.userId = payload.id;
            client.data.email = payload.email;

            // Track user socket
            if (!this.userSockets.has(payload.id)) {
                this.userSockets.set(payload.id, new Set());
            }
            this.userSockets.get(payload.id).add(client.id);

            console.log(`Chat: User ${payload.email} connected (socket: ${client.id})`);
        } catch (error) {
            console.log('Chat: Invalid token, disconnecting client');
            client.disconnect();
        }
    }

    handleDisconnect(client: Socket) {
        const userId = client.data?.userId;
        if (userId && this.userSockets.has(userId)) {
            this.userSockets.get(userId).delete(client.id);
            if (this.userSockets.get(userId).size === 0) {
                this.userSockets.delete(userId);
            }
        }
        console.log(`Chat: Client disconnected (socket: ${client.id})`);
    }

    @SubscribeMessage('joinChat')
    async handleJoinChat(
        @ConnectedSocket() client: Socket,
        @MessageBody() data: { chatId: number },
    ) {
        const room = `chat_${data.chatId}`;
        client.join(room);
        console.log(`User ${client.data.userId} joined room ${room}`);
        return { event: 'joinedChat', data: { chatId: data.chatId } };
    }

    @SubscribeMessage('leaveChat')
    async handleLeaveChat(
        @ConnectedSocket() client: Socket,
        @MessageBody() data: { chatId: number },
    ) {
        const room = `chat_${data.chatId}`;
        client.leave(room);
        return { event: 'leftChat', data: { chatId: data.chatId } };
    }

    @SubscribeMessage('sendMessage')
    async handleSendMessage(
        @ConnectedSocket() client: Socket,
        @MessageBody() data: { chatId: number; message: string },
    ) {
        try {
            const userId = client.data.userId;
            const savedMessage = await this.chatService.sendMessage(
                data.chatId,
                userId,
                data.message,
            );

            // Broadcast to all clients in the chat room
            this.server.to(`chat_${data.chatId}`).emit('newMessage', savedMessage);

            return { event: 'messageSent', data: savedMessage };
        } catch (error) {
            return { event: 'error', data: { message: error.message } };
        }
    }

    @SubscribeMessage('typing')
    async handleTyping(
        @ConnectedSocket() client: Socket,
        @MessageBody() data: { chatId: number; isTyping: boolean },
    ) {
        const room = `chat_${data.chatId}`;
        client.to(room).emit('userTyping', {
            userId: client.data.userId,
            email: client.data.email,
            isTyping: data.isTyping,
        });
    }

    @SubscribeMessage('markRead')
    async handleMarkRead(
        @ConnectedSocket() client: Socket,
        @MessageBody() data: { chatId: number },
    ) {
        try {
            await this.chatService.markMessagesAsRead(data.chatId, client.data.userId);
            this.server.to(`chat_${data.chatId}`).emit('messagesRead', {
                chatId: data.chatId,
                userId: client.data.userId,
            });
        } catch (error) {
            return { event: 'error', data: { message: error.message } };
        }
    }
}
