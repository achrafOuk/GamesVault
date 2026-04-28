import { Controller, Get, Post, Req, Query, Sse } from '@nestjs/common';
import { NotificationsService } from './notifications.service';
import type { Request } from 'express';
import { NotificationsServerService } from './notifications-server.service';
import { map } from 'rxjs/operators';
import { ApiOperation, ApiOkResponse, ApiQuery } from '@nestjs/swagger';
import { NotificationCountDTO } from './dto/notifications-count.dto';
import { NotificationReadtDTO } from './dto/notification-read.dto';
import { PaginationQueryDto } from '../games/dto/pagination-query.dto';
import { PaginatedNotification } from './dto/notification-pagination.dto';

@Controller('notifications')
export class NotificationsController {
  constructor(
    private readonly notificationsService: NotificationsService,
    private readonly notificationsServerService: NotificationsServerService
    
  ) {}


  @Get()
  @ApiOperation({summary: "return paginated notification"})
  @ApiQuery({
		name: "page",
		required: false,
		type: Number,
		description: "Page number (1-based), default 1",
	})
	@ApiQuery({
		name: "limit",
		required: false,
		type: Number,
		description: "Page size, default 20, max 100",
	})
  @ApiOkResponse({
     description: "Notification",
     type: PaginatedNotification
  })

  async getAll(@Req() req: Request, @Query() query: PaginationQueryDto,) 
  {
    return this.notificationsService.getAll(req.user.id, query.page, query.limit);
  }


  @ApiOperation({summary: "return the number of unread notifications"})
  @ApiOkResponse({
     description: "",
     type: NotificationCountDTO
  })
  @Get('unread/count')
  async getUnreadCount(@Req() req: Request) {
    return { count: await this.notificationsService.getUnreadCount(req.user.id) };
  }

  @ApiOperation({summary: "set all the messages of a user as read"})
  @ApiOkResponse({
     description: "",
     type: NotificationReadtDTO
  })
  @Post('read')
  async markAllAsRead(@Req() req: Request,   ) {
    await this.notificationsService.markAllAsRead(req.user.id);
    return { success: true };
  }

  @Sse('/stream')
  async streamNotifications(@Req() req: Request) 
  {
    
    const subject = this.notificationsServerService.subscribeToNotifications(req.user.id);
    // let notifications_count:number = 1;
    
    // test only, will  be removed later
    // const timeout = setInterval(() => {
    //   const notification:NotificationDto ={
    //     id: this.idCounter,
    //     createdAt: new Date(),
    //     type: 'test',
    //     message: `This is a test notification ${this.idCounter}`,
    //     userId: req.user.id,
    //     isRead: false
    //   }
    //   this.idCounter++;

    //   this.notificationsServerService.notify(req.user.id, notification);
    //   console.log('Notification sent');
    // }, 1000);
    // req.on('close', () => {
    //   this.notificationsServerService.unsubscribeFromNotifications(req.user.id);
    //   clearTimeout(timeout);
    // });
    const unread_message = await this.notificationsService.getUnreadCount(req.user.id);
    console.log('unread_message:', unread_message);

    // Cleanup on client disconnect.
    req.on('close', () => {
      this.notificationsServerService.unsubscribeFromNotifications(req.user.id);
    });
      

    return subject.pipe(
      map((notification: any) => ({
        data: {count: unread_message, ...notification},
      })),
    );
  }


  @Get('/send-test')
  async sendTestNotification(@Req() req: Request) {
    this.notificationsService.createNotificationAndNotitify(req.user.id, 'NEW_LEVEL', 'This is a test notification');
    // const notification = await this.notificationsService.create(req.user.id, 'NEW_LEVEL', 'This is a test notification');
    // this.notificationsServerService.notify(req.user.id, notification);
    return { success: true };
  }
  
}
