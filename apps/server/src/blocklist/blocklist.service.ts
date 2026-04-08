import { Injectable, BadRequestException, NotFoundException, ConflictException, Inject, forwardRef } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Blocklist } from './entities/blocklist.entity';
import { UsersService } from '../users/users.service';
import { FriendsService } from '../friends/friends.service';
import { BlockUserGetDto } from './dto/block-user-get.dto';

@Injectable()
export class BlocklistService {
    constructor(
        @InjectRepository(Blocklist)
        private blocklistRepository: Repository<Blocklist>,
        private usersService: UsersService,
        @Inject(forwardRef(() => FriendsService))
        private friendsService: FriendsService,
    ) { }

    async blockUser(userId: number, blockedUserId: number) {
        if (userId === blockedUserId) {
            throw new BadRequestException('Cannot block yourself');
        }

        const blockedUser = await this.usersService.findOne(blockedUserId);
        if (!blockedUser) {
            throw new NotFoundException('User not found');
        }

        // Check if user is already blocked
        const existingBlock = await this.blocklistRepository.findOne({
            where: {
                user_id: userId,
                blocked_user_id: blockedUserId,
            },
        });

        if (existingBlock) {
            throw new ConflictException('User is already blocked');
        }

        // Remove friendship if exists
        try {
            await this.friendsService.removeFriend(userId, blockedUserId);
        } catch (error) {
            // Ignore if friendship doesn't exist
        }

        const block = this.blocklistRepository.create({
            user_id: userId,
            blocked_user_id: blockedUserId,
        });

        return this.blocklistRepository.save(block);
    }

    async unblockUser(userId: number, blockedUserId: number) {
        const block = await this.blocklistRepository.findOne({
            where: {
                user_id: userId,
                blocked_user_id: blockedUserId,
            },
        });

        if (!block) {
            throw new NotFoundException('User is not blocked');
        }

        return this.blocklistRepository.remove(block);
    }

    async getBlockedUsers(userId: number): Promise<BlockUserGetDto[]> {
        const blockedUsers = await this.blocklistRepository.find({
            where: {
                user_id: userId,
            },
            relations: ['blockedUser'],
        });

        return blockedUsers.map(block => ({
            id: block.blockedUser.id,
            firstName: block.blockedUser.firstName,
            lastName: block.blockedUser.lastName,
            email: block.blockedUser.email,
            nickname: block.blockedUser.nickname,
            profilePic: block.blockedUser.profilePic || "",
            blocked_at: block.created_at,
        }));
    }

    async isBlocked(userId: number, otherUserId: number): Promise<boolean> {
        const block = await this.blocklistRepository.findOne({
            where: [
                { user_id: userId, blocked_user_id: otherUserId },
                { user_id: otherUserId, blocked_user_id: userId },
            ],
        });

        return !!block;
    }
}
