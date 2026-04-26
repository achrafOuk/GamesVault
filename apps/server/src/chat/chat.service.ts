import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { User } from '../users/entities/user.entity';
import { Brackets, Repository, type SelectQueryBuilder } from 'typeorm';
import { Chat } from './entity/chat.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Message } from './entity/message.entity';
import type { PaginationQueryDto } from '../games/dto/pagination-meta.dto';
import type { PaginatedContact } from './dto/paginated-contact.dto';
import type {
  PaginatedChatMessagesResponseDto,
  PaginatedContactsResponseDto,
} from './dto/paginated-chat-responses.dto';

@Injectable()
export class ChatService {
  constructor(
    @InjectRepository(Chat)
    private chatRepository: Repository<Chat>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(Message)
    private messageRepository: Repository<Message>,
  )
  { }

  private buildPaginationMeta(total: number, page: number, limit: number) {
    return {
      total,
      page,
      limit,
      totalPages: limit > 0 ? Math.ceil(total / limit) : 0,
    };
  }

  async findConversation (
    chatId: number
  )
  {
    const conversation = await this.chatRepository
    .findOne({
      where:{
        id: chatId
      },
      select: ['id', 'user1Id', 'user2Id']

    });
    return conversation;
  }

  async createNewConversation(
    currentUser: Pick<User, 'id'>,
    targetUserId: number,
  ) {
    if (currentUser.id === targetUserId)
    {
      throw new ConflictException('you cannot create a conversation with yourself');
    }
    const userToTalk = await this.userRepository.findOne({
      where: {
        id: targetUserId,
      },
    });
    if (!userToTalk)
    {
      throw new NotFoundException('user not found');
    }
    const conversation = await this.chatRepository.findOne({
      where:[{
        user1Id:currentUser.id,
        user2Id: targetUserId,
      },
      {
        user1Id:targetUserId,
        user2Id: currentUser.id,
      }
    ]
    });
    
    if (conversation)
    {
      return {conversationId: conversation.id};
      //throw new ConflictException('conversation already exists');
    }
    const new_covnersation = this.chatRepository.create({
      user1Id:currentUser.id,
      user2Id: targetUserId,
    });
    await this.chatRepository.save(new_covnersation);
    return {conversationId: new_covnersation.id};
  }

  async getContacts(
    currentUser: Pick<User, 'id'>,
    query: PaginatedContact,
  ): Promise<PaginatedContactsResponseDto> 
  {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const skip = (page - 1) * limit;
    const search = query.search?.trim();
    const searchPattern = search ? `%${search}%` : undefined;
    const applyContactSearchFilter = (qb: SelectQueryBuilder<Chat>) => {
      if (!searchPattern) {
        return qb;
      }

      return qb.andWhere(
        new Brackets((where) => {
          where.where(
            `CASE WHEN u1.id = :id THEN u2."nickname" ELSE u1."nickname" END ILIKE :search`,
          ).orWhere(
            `CASE WHEN u1.id = :id THEN u2."firstName" ELSE u1."firstName" END ILIKE :search`,
          ).orWhere(
            `CASE WHEN u1.id = :id THEN u2."lastName" ELSE u1."lastName" END ILIKE :search`,
          );
        }),
      )
      .setParameters({'search': searchPattern, id: currentUser.id});
    };

    const totalQuery = applyContactSearchFilter(this.chatRepository
      .createQueryBuilder('c')
      .innerJoin('c.user1', 'u1')
      .innerJoin('c.user2', 'u2')
      .where(
        new Brackets((where) => {
          where
            .where('c.user1Id = :id', { id: currentUser.id })
            .orWhere('c.user2Id = :id', { id: currentUser.id });
        }),
      ));

    const total = await totalQuery.getCount();

    const buildQuery = (field:string, alias:string, id:number) => {
      const result = `
        CASE
          WHEN u1.id = ${id} THEN u2."${field}"
          ELSE u1."${field}"
        END AS "${alias}"
      `;
      return result;
    }

    const contactsQuery = applyContactSearchFilter(this.chatRepository
    .createQueryBuilder('c')
    .innerJoin('c.user1', 'u1')
    .innerJoin('c.user2', 'u2')
    // TODO: uncommne this
    //.innerJoin(Message, 'm', 'm.chat_id = c.id')
    .select([
      'c.id as id',
      `${buildQuery('nickname', 'nickname', currentUser.id)}`,
      `${buildQuery('firstName', 'firstName', currentUser.id)}`,
      `${buildQuery('lastName', 'lastName', currentUser.id)}`,
      `${buildQuery('isOnline', 'isOnline', currentUser.id)}`,
      `${buildQuery('profilePic', 'ProfilePic', currentUser.id)}`,
    ])
    .addSelect((qb) =>
      qb.subQuery()
        .select(`
        CASE 
        WHEN LENGTH(m.message) > 7 
        THEN CONCAT(LEFT(m.message, 7), '...')
        ELSE m.message
        END`)
        .from(Message, 'm')
        .where('m.chatId = c.id')
        .orderBy('m.createdAt', 'DESC')
        .limit(1),
      'last_message'
    )
    .addSelect((qb) =>
      qb.subQuery()
        .select('m.createdAt')
        .from(Message, 'm')
        .where('m.chatId = c.id')
        .orderBy('m.createdAt', 'DESC')
        .limit(1),
      'sendAt'
    )
    .addSelect((qb) =>
      qb.subQuery()
        .select(`
          CASE when sender_id = :id and is_read is null then false
          when sender_id = :id and is_read is not null then true
          else null
          END AS isRead
        `)
        .from(Message, 'm')
        .where('m.chatId = c.id')
        .orderBy('m.createdAt', 'DESC')
        .limit(1),
      'isRead'
    )
    .where(
      new Brackets((where) => {
        where
          .where('c.user1Id = :id', { id: currentUser.id })
          .orWhere('c.user2Id = :id', { id: currentUser.id });
      }),
    )
    .orderBy(
      `(SELECT m.created_at FROM messages m WHERE m.chat_id = c.chat_id ORDER BY m.created_at DESC LIMIT 1)`,
      "DESC"
    )
    .offset(skip)
    .limit(limit)
    .setParameter('id', currentUser.id));

    const conversations = await contactsQuery
    // .orderBy('m.created', 'DESC')
    .getRawMany();
    return {
      data: conversations,
      meta: this.buildPaginationMeta(total, page, limit),
    };
  }

  async getChatContact(
    currentUser: Pick<User, 'id'>,
    chatId: number,
  ) {
    const conversation = await this.findConversation(chatId)
    if (!conversation)
    {
      throw new NotFoundException("conversation does not exists")
    }
    console.log(typeof conversation.user1Id , typeof currentUser.id , conversation.user2Id )
    const userId = currentUser.id;
    if (conversation.user1Id !== userId && conversation.user2Id !== userId)
    {
      throw new NotFoundException("conversation does not exists 1")
    }
    const targetUser = conversation.user1Id !== userId ? conversation.user1Id : conversation.user2Id;
    const targerUserData = await this.userRepository
    .createQueryBuilder('u')
    .select([
      'u.firstName as "firstName"',
      'u.lastName as "lastName"',
      'u.nickname as "nickname"',
      'u.profilePic as "profilePic"',
      'u.isOnline as "isOnline"',
    ])
    .where('u.id = :targetUser', { targetUser:targetUser })
    .getRawOne();
    return targerUserData;
  }

  async getChatMessage(
    currentUser: Pick<User, 'id'>,
    chatId: Pick<Chat, 'id'>['id'],
    query: PaginationQueryDto,
  ): Promise<PaginatedChatMessagesResponseDto> {
    const conversation = await this.findConversation(chatId);
    if (!conversation)
    {
      throw new NotFoundException("conversation does not exists");
    }
    if (conversation.user1Id !== currentUser.id && conversation.user2Id !== currentUser.id)
    {
      throw new NotFoundException("conversation does not exists");
    }
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const skip = (page - 1) * limit;

    const total = await this.messageRepository
      .createQueryBuilder('m')
      .where('m.chatId = :chatId', { chatId })
      .getCount();

    const messages = await this.messageRepository
      .createQueryBuilder('m')
      .select([
        'm.id as id',
        'm.message as content',
        'm.createdAt as "sendAt"',
      ])
      .addSelect(`
      CASE
        WHEN m.senderId = :currentId THEN true
        ELSE false
      END
    `, 'isMine')
    .setParameter('currentId', currentUser.id)
    .where('m.chatId = :chatId', { chatId })
    .orderBy('m.id', 'DESC')
    .offset(skip)
    .limit(limit)
    .getRawMany();
    return {
      data: messages,
      meta: this.buildPaginationMeta(total, page, limit),
    };
  }

  private formatSendMessage (
    message: Message,
    currentUser: Pick<User, 'id'>['id'], 
  )
  {
    return {
      id: message.id,
      content: message.message,
      sendAt: message.createdAt,
      isMine: message.senderId === currentUser,

    }

  }

  async sendMessage(
    currentUser: Pick<User, 'id'>, 
    chatId: Pick<Chat, 'id'>['id'], 
    message: {message: string}
  )
  {
    const conversation = await this.findConversation(chatId)
    if (conversation == null)
    {
      throw new NotFoundException("conversation does not exists")
    }
    if (conversation.user1Id !== currentUser.id && conversation.user2Id !== currentUser.id)
    {
      throw new NotFoundException("conversation does not exists 1")
    }
    const new_message = this.messageRepository.create({
      chatId,
      senderId: currentUser.id,
      message:message.message
    });
    const savedMessage = await this.messageRepository.save(new_message);

    // format message
    const result = this.formatSendMessage(savedMessage, currentUser.id);
    console.log('result;', result);
    return result;
  }

  async findConversationForUser(
    userId: Pick<User, 'id'>['id'],
    chatId: Pick<Chat, 'id'>['id'],
  ) {
    const conversation = await this.findConversation(chatId);
    if (conversation == null) {
      throw new NotFoundException('conversation does not exist');
    }
    if (conversation.user1Id !== userId && conversation.user2Id !== userId) {
      throw new NotFoundException('user is not a member of this conversation');
    }
    return conversation;
  }

  async sendMessageWS(
    currentUser: Pick<User, 'id'>['id'], 
    chatId: Pick<Chat, 'id'>['id'], 
    message: string
  )
  {
    const conversation = await this.findConversation(chatId)
    if (conversation == null)
    {
      throw new NotFoundException("conversation does not exists")
    }
    if (conversation.user1Id !== currentUser && conversation.user2Id !== currentUser)
    {
      throw new NotFoundException("conversation does not exists 1")
    }

    const new_message = this.messageRepository.create({
      chatId,
      senderId: currentUser,
      message:message,
    });
    const savedMessage = await this.messageRepository.save(new_message);

    // return savedMessage;
    const result = this.formatSendMessage(savedMessage, currentUser);
    console.log('result;', result);
    return result;

  }

  async getChatMembers ( chatId,)
  {
    const chat = await this.findConversation (chatId);
    // this won't never happend
    if (!chat) return;
    return [chat.user1Id, chat.user2Id]
  }

  async getContact(
    currentUser: Pick<User, 'id'>['id'],
    chatId: Pick<Chat, 'id'>['id']
  ) 
  {
    const buildQuery = (field:string, alias:string, id:number) => {
      const result = `
        CASE
          WHEN u1.id = ${id} THEN u2."${field}"
          ELSE u1."${field}"
        END AS "${alias}"
      `;
      return result;
    }

    const conversation = await this.chatRepository
    .createQueryBuilder('c')
    .innerJoin('c.user1', 'u1')
    .innerJoin('c.user2', 'u2')
    .select([
      'c.id as id',
      `${buildQuery('nickname', 'nickname', currentUser)}`,
      `${buildQuery('firstName', 'firstName', currentUser)}`,
      `${buildQuery('lastName', 'lastName', currentUser)}`,
      `${buildQuery('isOnline', 'isOnline', currentUser)}`,
      `${buildQuery('profilePic', 'ProfilePic', currentUser)}`,
    ])
    .addSelect((qb) =>
      qb.subQuery()
        .select(`
        CASE 
        WHEN LENGTH(m.message) > 7 
        THEN CONCAT(LEFT(m.message, 7), '...')
        ELSE m.message
        END`)
        .from(Message, 'm')
        .where('m.chatId = c.id')
        .orderBy('m.createdAt', 'DESC')
        .limit(1),
      'last_message'
    )
    .addSelect((qb) =>
      qb.subQuery()
        .select('m.createdAt')
        .from(Message, 'm')
        .where('m.chatId = c.id')
        .orderBy('m.createdAt', 'DESC')
        .limit(1),
      'sendAt'
    )
    .addSelect((qb) =>
      qb.subQuery()
        .select(`
          CASE when sender_id = :id and is_read is null then false
          when sender_id = :id and is_read is not null then true
          else null
          END AS isRead
        `)
        .from(Message, 'm')
        .where('m.chatId = c.id')
        .orderBy('m.createdAt', 'DESC')
        .limit(1),
      'isRead'
    )
    .where('c.chat_id = :chatId', {chatId})
    .setParameter('id', currentUser)
    .getRawOne();
    
    return conversation;
  }

  
}

