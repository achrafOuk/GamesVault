import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Not, In, Repository } from 'typeorm';
import { Notification } from './entities/notification.entity';

const ACTION_TYPES = ['friend_request'];

@Injectable()
export class NotificationsService {
  constructor(
    @InjectRepository(Notification)
    private notificationsRepository: Repository<Notification>,
  ) {}

  async create(userId: number, type: string, message: string, relatedUserId?: number): Promise<Notification> {
    const notification = this.notificationsRepository.create({
      userId,
      type,
      message,
      relatedUserId: relatedUserId ?? null,
    });
    return this.notificationsRepository.save(notification);
  }

  async getAll(userId: number): Promise<Notification[]> {
    return this.notificationsRepository.find({
      where: { userId },
      order: { createdAt: 'DESC' },
      take: 50,
    });
  }

  async markAllAsRead(userId: number): Promise<void> {
    await this.notificationsRepository.update(
      { userId, isRead: false, type: Not(In(ACTION_TYPES)) },
      { isRead: true },
    );
  }

  async deleteRead(userId: number): Promise<void> {
    await this.notificationsRepository.delete({
      userId,
      isRead: true,
    });
  }

  async markAsRead(id: number, userId: number): Promise<void> {
    await this.notificationsRepository.update(
      { id, userId },
      { isRead: true },
    );
  }

}
