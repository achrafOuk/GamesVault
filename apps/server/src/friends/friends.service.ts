import {
  Injectable,
  BadRequestException,
  NotFoundException,
  ConflictException,
  Inject,
  forwardRef,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Friend } from './entities/friend.entity';
import { UsersService } from '../users/users.service';
import { BlocklistService } from '../blocklist/blocklist.service';
import { NotificationsService } from '../notifications/notifications.service';
import { NotificationsServerService } from 'src/notifications/notifications-server.service';

@Injectable()
export class FriendsService {
  constructor(
    @InjectRepository(Friend)
    private friendsRepository: Repository<Friend>,
    private usersService: UsersService,
    @Inject(forwardRef(() => BlocklistService))
    private blocklistService: BlocklistService,
    private notificationsService: NotificationsService,
    private notificationsServerService: NotificationsServerService,
  ) {}

  async sendFriendRequest(userId: number, friendId: number) {
    if (userId === friendId) {
      throw new BadRequestException('Cannot send friend request to yourself');
    }

    const friend = await this.usersService.findOne(friendId);
    if (!friend) {
      throw new NotFoundException('User not found');
    }

    // Check if users are blocked
    const isBlocked = await this.blocklistService.isBlocked(userId, friendId);
    if (isBlocked) {
      throw new BadRequestException(
        'Cannot send friend request to a blocked user',
      );
    }

    // Check if friendship already exists
    const existingFriendship = await this.friendsRepository.findOne({
      where: [
        { user_id: userId, friend_id: friendId },
        { user_id: friendId, friend_id: userId },
      ],
    });

    if (existingFriendship) {
      throw new ConflictException(
        'Friend request already exists or users are already friends',
      );
    }

    const friendRequest = this.friendsRepository.create({
      user_id: userId,
      friend_id: friendId,
      is_accepted: false,
    });

    const saved = await this.friendsRepository.save(friendRequest);

    const sender = await this.usersService.findOne(userId);
    const senderName = sender?.nickname || sender?.firstName || 'Someone';
    await this.notificationsService.create(
      friendId,
      'FRIEND_REQUEST',
      `You received a friend request from "${senderName}"`,
    );
    this.notificationsServerService.notify(friendId, {
      type: 'FRIEND_REQUEST',
      message: `You received a friend request from "${senderName}"`,
    });

    return saved;
  }

  async acceptFriendRequest(userId: number, requesterId: number) {
    const friendRequest = await this.friendsRepository.findOne({
      where: {
        user_id: requesterId,
        friend_id: userId,
        is_accepted: false,
      },
    });

    if (!friendRequest) {
      throw new NotFoundException('Friend request not found');
    }

    friendRequest.is_accepted = true;
    const saved = await this.friendsRepository.save(friendRequest);

    const accepter = await this.usersService.findOne(userId);
    const accepterName = accepter?.nickname || accepter?.firstName || 'Someone';
    await this.notificationsService.create(
      requesterId,
      'FRIEND_ACCEPT',
      `${accepterName} accepted your friend request`,
    );

    return saved;
  }

  async rejectFriendRequest(userId: number, requesterId: number) {
    const friendRequest = await this.friendsRepository.findOne({
      where: {
        user_id: requesterId,
        friend_id: userId,
        is_accepted: false,
      },
    });

    if (!friendRequest) {
      throw new NotFoundException('Friend request not found');
    }

    return this.friendsRepository.remove(friendRequest);
  }

  async removeFriend(userId: number, friendId: number) {
    const friendship = await this.friendsRepository.findOne({
      where: [
        { user_id: userId, friend_id: friendId },
        { user_id: friendId, friend_id: userId },
      ],
    });

    if (!friendship) {
      throw new NotFoundException('Friendship not found');
    }

    return this.friendsRepository.remove(friendship);
  }

  async getFriends(userId: number) {
    const friendships = await this.friendsRepository.find({
      where: [
        { user_id: userId, is_accepted: true },
        { friend_id: userId, is_accepted: true },
      ],
      relations: ['user', 'friend'],
    });

    return friendships.map((friendship) => {
      const friend =
        friendship.user_id === userId ? friendship.friend : friendship.user;
      return friend;
    });
  }

  async getPendingRequests(userId: number) {
    const pendingRequests = await this.friendsRepository.find({
      where: {
        friend_id: userId,
        is_accepted: false,
      },
      relations: ['user'],
    });

    return pendingRequests.map((request) => ({
      id: request.user.id,
      firstName: request.user.firstName,
      lastName: request.user.lastName,
      email: request.user.email,
      // phoneNumber: request.user.phoneNumber,
      profilePic: request.user.profilePic,
      created_at: request.created_at,
    }));
  }

  async getSentRequests(userId: number) {
    const sentRequests = await this.friendsRepository.find({
      where: {
        user_id: userId,
        is_accepted: false,
      },
      relations: ['friend'],
    });

    return sentRequests.map((request) => ({
      id: request.friend.id,
      firstName: request.friend.firstName,
      lastName: request.friend.lastName,
      email: request.friend.email,
      nickname: request.friend.nickname,
      profilePic: request.friend.profilePic,
      created_at: request.created_at,
    }));
  }
}
