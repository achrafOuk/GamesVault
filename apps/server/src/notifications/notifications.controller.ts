import { Controller, Get, Post, Param, Req, ParseIntPipe } from '@nestjs/common';
import { NotificationsService } from './notifications.service';
import type { Request } from 'express';

@Controller('notifications')
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  @Get()
  async getAll(@Req() req: Request) {
    return this.notificationsService.getAll(req.user.id);
  }

  @Get('unread')
  async getUnread(@Req() req: Request) {
    return this.notificationsService.getUnread(req.user.id);
  }

  @Get('unread/count')
  async getUnreadCount(@Req() req: Request) {
    return { count: await this.notificationsService.getUnreadCount(req.user.id) };
  }

  @Post('read')
  async markAllAsRead(@Req() req: Request) {
    await this.notificationsService.markAllAsRead(req.user.id);
    return { success: true };
  }

  @Post(':id/read')
  async markAsRead(
    @Param('id', ParseIntPipe) id: number,
    @Req() req: Request,
  ) {
    await this.notificationsService.markAsRead(id, req.user.id);
    return { success: true };
  }
}
