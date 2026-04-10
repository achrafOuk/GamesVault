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
import { forwardRef, Inject, Logger } from '@nestjs/common';

@WebSocketGateway({
    cors: {
        origin: process.env.CORS_ORIGIN || 'http://localhost:3001',
        credentials: true,
    },
    namespace: '/chat',
})
export class ChatGateway implements OnGatewayConnection, OnGatewayDisconnect {
    logger = new Logger(ChatGateway.name);
    @WebSocketServer()
    server!: Server;

    // socketId → userId
    private userSockets = new Map<number, Set<string>>();
    // chatId → Set of socketIds currently in that room
    private chatRooms = new Map<number, Set<string>>();

    constructor(
        @Inject(forwardRef(() => ChatService))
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

            if (!this.userSockets.has(payload.id)) {
                this.userSockets.set(payload.id, new Set());
            }
            this.userSockets.get(payload.id)!.add(client.id);

            //console.log(`Chat: User ${payload.email} connected (socket: ${client.id})`);
        } catch (error) {
            //console.log('Chat: Invalid token, disconnecting client');
            client.disconnect();
        }
    }

    handleDisconnect(client: Socket) {
        const userId = client.data?.userId;
        if (userId && this.userSockets.has(userId)) {
            this.userSockets.get(userId)!.delete(client.id);
            if (this.userSockets.get(userId)!.size === 0) {
                this.userSockets.delete(userId);
            }
        }
        // Remove from all tracked chat rooms
        for (const [chatId, sockets] of this.chatRooms) {
            sockets.delete(client.id);
            if (sockets.size === 0) this.chatRooms.delete(chatId);
        }
        //console.log(`Chat: Client disconnected (socket: ${client.id})`);
    }

    @SubscribeMessage('joinChat')
    async handleJoinChat(
        @ConnectedSocket() client: Socket,
        @MessageBody() data: { chatId: number },
    ) {
        const room = `chat_${data.chatId}`;
        client.join(room);

        if (!this.chatRooms.has(data.chatId)) {
            this.chatRooms.set(data.chatId, new Set());
        }
        this.chatRooms.get(data.chatId)!.add(client.id);

        //console.log(`User ${client.data.userId} joined room ${room}`);
        return { event: 'joinedChat', data: { chatId: data.chatId } };
    }

    @SubscribeMessage('leaveChat')
    async handleLeaveChat(
        @ConnectedSocket() client: Socket,
        @MessageBody() data: { chatId: number },
    ) {
        const room = `chat_${data.chatId}`;
        client.leave(room);
        this.chatRooms.get(data.chatId)?.delete(client.id);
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

            // Broadcast to everyone currently viewing this chat
            this.server.to(`chat_${data.chatId}`).emit('newMessage', savedMessage);

            // Notify the recipient if they are not in the room
            const chat = await this.chatService.getChatById(data.chatId);
            if (chat) {
                const recipientId = chat.user1Id === userId ? chat.user2Id : chat.user1Id;
                const sender = chat.user1Id === userId ? chat.user1 : chat.user2;
                const recipientSockets = this.userSockets.get(recipientId);

                if (recipientSockets && recipientSockets.size > 0) {
                    const inRoom = this.chatRooms.get(data.chatId);
                    const recipientInRoom = inRoom
                        ? [...recipientSockets].some(sid => inRoom.has(sid))
                        : false;

                    if (!recipientInRoom) {
                        const payload = {
                            chat: {
                                id: data.chatId,
                                otherUser: {
                                    id: sender.id,
                                    username: sender.nickname || sender.firstName,
                                    image: sender.profilePic || null,
                                    isOnline: true,
                                },
                            },
                            message: savedMessage,
                        };
                        for (const socketId of recipientSockets) {
                            this.server.to(socketId).emit('newConversation', payload);
                        }
                    }
                }
            }

            return { event: 'messageSent', data: savedMessage };
        } catch (error: any) {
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
            chatId: data.chatId,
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
        } catch (error: any) {
            return { event: 'error', data: { message: error.message } };
        }
    }
}
