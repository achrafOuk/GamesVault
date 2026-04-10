import { Injectable, ForbiddenException, NotFoundException, forwardRef, Inject, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Chat } from './entities/chat.entity';
import { Message } from './entities/message.entity';
import { ChatGateway } from './chat.gateway';

@Injectable()
export class ChatService {
    logger = new Logger(ChatService.name);
    constructor(
        @InjectRepository(Chat)
        private chatRepository: Repository<Chat>,
        @InjectRepository(Message)
        private messageRepository: Repository<Message>,
        @Inject(forwardRef(() => ChatGateway))
        private readonly chatgateway: ChatGateway,
    ) { }

    async getUserChats(userId: number) {
        const chats = await this.chatRepository
            .createQueryBuilder('chat')
            .leftJoinAndSelect('chat.user1', 'user1')
            .leftJoinAndSelect('chat.user2', 'user2')
            .where('chat.user1Id = :userId OR chat.user2Id = :userId', { userId })
            .orderBy('chat.updatedAt', 'DESC')
            .getMany();

        const chatsWithLastMessage = await Promise.all(
            chats.map(async (chat) => {
                const lastMessage = await this.messageRepository.findOne({
                    where: { chatId: chat.id },
                    order: { createdAt: 'DESC' },
                });

                const unreadCount = await this.messageRepository
                    .createQueryBuilder('msg')
                    .where('msg.chatId = :chatId', { chatId: chat.id })
                    .andWhere('msg.senderId != :userId', { userId })
                    .andWhere('msg.senderReadAt IS NULL')
                    .getCount();

                const otherUser = chat.user1Id === userId ? chat.user2 : chat.user1;

                return {
                    id: chat.id,
                    otherUser: {
                        id: otherUser.id,
                        username: otherUser.nickname || `${otherUser.firstName} ${otherUser.lastName}`,
                        image: otherUser.profilePic,
                        isOnline: otherUser.isOnline,
                    },
                    lastMessage: lastMessage
                        ? {
                            id: lastMessage.id,
                            message: lastMessage.message,
                            createdAt: lastMessage.createdAt,
                            senderId: lastMessage.senderId,
                        }
                        : null,
                    unreadCount,
                };
            }),
        );

        // Sort by last message time (most recent first)
        return chatsWithLastMessage.sort((a, b) => {
            if (!a.lastMessage) return 1;
            if (!b.lastMessage) return -1;
            return new Date(b.lastMessage.createdAt).getTime() - new Date(a.lastMessage.createdAt).getTime();
        });
    }

    async getOrCreateChat(userId: number, otherUserId: number) {
        if (userId === otherUserId) {
            throw new ForbiddenException('Cannot start a chat with yourself');
        }

        // Check for existing chat (either direction)
        let chat = await this.chatRepository.findOne({
            where: [
                { user1Id: userId, user2Id: otherUserId },
                { user1Id: otherUserId, user2Id: userId },
            ],
            relations: ['user1', 'user2'],
        });

        if (!chat) {
            chat = this.chatRepository.create({
                user1Id: userId,
                user2Id: otherUserId,
            });
            chat = await this.chatRepository.save(chat);
            chat = await this.chatRepository.findOne({
                where: { id: chat.id },
                relations: ['user1', 'user2'],
            });
        }

        if (!chat) {
            throw new NotFoundException('Chat not found');
        }

        const otherUserData = chat.user1Id === userId ? chat.user2 : chat.user1;

        return {
            id: chat.id,
            otherUser: {
                id: otherUserData.id,
                username: otherUserData.nickname || `${otherUserData.firstName} ${otherUserData.lastName}`,
                image: otherUserData.profilePic,
                isOnline: otherUserData.isOnline,
            },
        };
    }

    async getChatMessages(chatId: number, userId: number, page = 1, limit = 50) {
        // Verify the user belongs to this chat
        const chat = await this.chatRepository.findOne({ where: { id: chatId } });
        if (!chat) {
            throw new NotFoundException('Chat not found');
        }
        if (chat.user1Id !== userId && chat.user2Id !== userId) {
            throw new ForbiddenException('You are not a member of this chat');
        }

        const [messages, total] = await this.messageRepository.findAndCount({
            where: { chatId },
            order: { createdAt: 'ASC' },
            skip: (page - 1) * limit,
            take: 10000,
            relations: ['sender'],
        });

        return {
            messages: messages.map((msg) => ({
                id: msg.id,
                message: msg.message,
                senderId: msg.senderId,
                senderUsername: msg.sender.nickname || `${msg.sender.firstName} ${msg.sender.lastName}`,
                createdAt: msg.createdAt,
                read: !!msg.senderReadAt,
            })),
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit),
        };
    }

    async sendMessage(chatId: number, senderId: number, messageText: string) {
        const chat = await this.chatRepository.findOne({ where: { id: chatId } });
        if (!chat) {
            throw new NotFoundException('Chat not found');
        }
        if (chat.user1Id !== senderId && chat.user2Id !== senderId) {
            throw new ForbiddenException('You are not a member of this chat');
        }

        const message = this.messageRepository.create({
            chatId,
            senderId,
            message: messageText,
        });
        const savedMessage = await this.messageRepository.save(message);

        this.logger.log(`User ${senderId} sent message in chat ${chatId}: ${messageText}`);

        // Update chat's updatedAt to reflect recent activity
        await this.chatRepository.update(chatId, { updatedAt: new Date() });
        this.chatgateway.server.to(`chat_${chatId}`).emit('newMessage', {
            id: savedMessage.id,
            message: savedMessage.message,
            chatId: savedMessage.chatId,
            senderId: savedMessage.senderId,
            createdAt: savedMessage.createdAt,
        });
        this.logger.log(`Message sent in chat ${chatId}: ${messageText}`);
        return {
            id: savedMessage.id,
            message: savedMessage.message,
            senderId: savedMessage.senderId,
            createdAt: savedMessage.createdAt,
            chatId: savedMessage.chatId,
        };
    }

    async getChatById(chatId: number) {
        return this.chatRepository.findOne({
            where: { id: chatId },
            relations: ['user1', 'user2'],
        });
    }

    async markMessagesAsRead(chatId: number, userId: number) {
        const chat = await this.chatRepository.findOne({ where: { id: chatId } });
        if (!chat) {
            throw new NotFoundException('Chat not found');
        }
        if (chat.user1Id !== userId && chat.user2Id !== userId) {
            throw new ForbiddenException('You are not a member of this chat');
        }

        await this.messageRepository
            .createQueryBuilder()
            .update(Message)
            .set({ senderReadAt: new Date() })
            .where('chatId = :chatId', { chatId })
            .andWhere('senderId != :userId', { userId })
            .andWhere('senderReadAt IS NULL')
            .execute();

        return { success: true };
    }
}
