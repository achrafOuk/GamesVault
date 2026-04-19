import { Controller, Get, Post, Param, Req, ParseIntPipe, Query } from '@nestjs/common';
import { NotificationsService } from './notifications.service';
import type { Request } from 'express';

@Controller('notifications')
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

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

  
}
