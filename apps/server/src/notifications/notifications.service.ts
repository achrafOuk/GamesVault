import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Notification, NotificationType } from './entities/notification.entity';
import { NotificationsServerService } from './notifications-server.service';
import { User } from 'src/users/entities/user.entity';

@Injectable()
export class NotificationsService {
  constructor(
    @InjectRepository(Notification)
    private notificationsRepository: Repository<Notification>,

    private notificationsServerService: NotificationsServerService,
  ) {}

  async create(userId: number, type: NotificationType, message: string): Promise<Notification> {
    const notification = this.notificationsRepository.create({
      userId,
      type,
      message,
    });
    return this.notificationsRepository.save(notification);
  }

  async getAll(userId: number, page: number = 1, limit: number = 10) {
    const skip = (page - 1) * limit;
    const [data, total] = await this.notificationsRepository.findAndCount({
      where: { userId },
      order: { createdAt: 'DESC' },
      skip: skip,
      take: limit,
      select: {
        id: true,
        type: true,
        message: true,
        createdAt: true,
        isRead: true,
      },
    });
    return {
      data: data,
      meta: {
        total: data.length,
        page,
        limit,
        totalPages: total/limit,
      },
    }
  }

  async markAllAsRead(userId: number): Promise<void> {
    await this.notificationsRepository.update(
      { userId, isRead: false },
      { isRead: true },
    );
  }

  async markAsRead(id: number, userId: number): Promise<void> {
    await this.notificationsRepository.update(
      { id, userId },
      { isRead: true },
    );
  }

  async getUnreadCount(userId: number) {
    let result = await this.notificationsRepository.count({
      where: { userId, isRead: false },
    });
    return (result > 10 ? "+10" : result.toString());
  }

  async createNotificationAndNotitify(userId: number, type: NotificationType, message: string)
  {

    const notification = await this.create(userId, type, message);

    this.notificationsServerService.notify(userId, notification);
    console.log('notify user:', userId);
  }





}
