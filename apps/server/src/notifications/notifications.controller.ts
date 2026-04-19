import { Controller, Get, Post, Param, Req, ParseIntPipe, Query, Sse } from '@nestjs/common';
import { NotificationsService } from './notifications.service';
import type { Request } from 'express';
import { NotificationsServerService } from './notifications-server.service';
import { map } from 'rxjs/operators';

@Controller('notifications')
export class NotificationsController {
  constructor(
    private readonly notificationsService: NotificationsService,
    private readonly notificationsServerService: NotificationsServerService
  ) {}

  @Get()
  async getAll(@Req() req: Request, @Query('page') page: number = 1, @Query('limit') limit: number = 10) {
    return this.notificationsService.getAll(req.user.id);
  }


  @Get('unread/count')
  async getUnreadCount(@Req() req: Request) {
    return { count: await this.notificationsService.getUnreadCount(req.user.id) };
  }

  @Post('read')
  async markAllAsRead(@Req() req: Request,   ) {
    await this.notificationsService.markAllAsRead(req.user.id);
    return { success: true };
  }

  @Sse('/stream')
  async streamNotifications(@Req() req: Request) 
  {
    console.log('Stream notifications', req.user.id);
    const subject = this.notificationsServerService.subscribeToNotifications(req.user.id);
    
    const timeout = setTimeout(() => {
      this.notificationsServerService.notify(req.user.id, {
        type: 'test',
        message: 'This is a test notification',
      });
      console.log('Notification sent');
    }, 1000);
    req.on('close', () => {
      this.notificationsServerService.unsubscribeFromNotifications(req.user.id);
    clearTimeout(timeout);
    });
    return subject.pipe(
      map((notification: any) => ({
        data: notification,
      })),
    );
  }

  
}
