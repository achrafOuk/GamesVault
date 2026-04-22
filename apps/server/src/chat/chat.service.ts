import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { User } from '../users/entities/user.entity';
import { Repository } from 'typeorm';
import { Chat } from './entity/chat.entity';
import { InjectRepository } from '@nestjs/typeorm';

@Injectable()
export class ChatService {
  constructor(
    @InjectRepository(Chat)
    private chatRepository: Repository<Chat>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
  )
  { }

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
      throw new ConflictException('conversation already exists');
    }
    const new_covnersation = this.chatRepository.create({
      user1Id:currentUser.id,
      user2Id: targetUserId,
    });
    await this.chatRepository.save(new_covnersation);
  }

  async getContacts(
    currentUser: Pick<User, 'id'>,
  ) 
  {

  }

  async getChatContact(
    currentUser: Pick<User, 'id'>,
    targetUserId: number,
  ) {}

  async getChatMessage(
    currentUser: Pick<User, 'id'>,
    targetUserId: number,
  ) {

  }
}
