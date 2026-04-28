import {
  OnGatewayInit,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { UseGuards } from '@nestjs/common';
import { Server, Socket } from 'socket.io';
import { WsJwtAuthGuard, registerWsAuthMiddleware } from 'src/auth/guards/ws-jwt-auth.guard';
import { AuthService } from 'src/auth/auth.service';
import { FriendsService } from './friends.service';
import { NotificationsService } from 'src/notifications/notifications.service';
import { UsersSessionService } from 'src/users/users-session.service';

@UseGuards(WsJwtAuthGuard)
@WebSocketGateway({ namespace: 'presence', cors: { origin: process.env.CORS_ORIGIN } })
export class FriendsGateway implements OnGatewayInit {
  @WebSocketServer() server!: Server;

  constructor(
    private readonly friendsService: FriendsService,
    private readonly notificationsService: NotificationsService,
    private readonly userSessionService: UsersSessionService,
    private readonly authService: AuthService,
  ) {}

  afterInit(server: Server) {
    registerWsAuthMiddleware(server, this.authService);
  }

  private emitToUser(userId: number, event: string, data: any) {
    const session = this.userSessionService.getUserSession(userId);
    if (!session) return;
    for (const socketId of session.sockets) {
      this.server.to(socketId).emit(event, data);
    }
  }

  @SubscribeMessage('send_friend_request')
  async handleSendFriendRequest(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { friendId: number },
  ) {
    const userId = client.data?.user?.id ?? client.user?.id;
    if (!userId) return;
    try {
      await this.friendsService.sendFriendRequest(userId, data.friendId);
      const notifications = await this.notificationsService.getAll(data.friendId);
      this.emitToUser(data.friendId, 'friend_request_received', {
        fromUserId: userId,
        notification: notifications[0],
      });
      client.emit('friend_request_sent', { friendId: data.friendId });
    } catch (e: any) {
      client.emit('friend_request_error', { message: e.message });
    }
  }

  @SubscribeMessage('accept_friend_request')
  async handleAcceptFriendRequest(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { userId: number },
  ) {
    const myId = client.data?.user?.id ?? client.user?.id;
    if (!myId) return;
    try {
      await this.friendsService.acceptFriendRequest(myId, data.userId);
      this.emitToUser(data.userId, 'friend_request_accepted', { byUserId: myId });
      client.emit('friend_list_updated', {});
    } catch (e: any) {
      client.emit('friend_request_error', { message: e.message });
    }
  }

  @SubscribeMessage('reject_friend_request')
  async handleRejectFriendRequest(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { userId: number },
  ) {
    const myId = client.data?.user?.id ?? client.user?.id;
    if (!myId) return;
    try {
      await this.friendsService.rejectFriendRequest(myId, data.userId);
      client.emit('friend_list_updated', {});
    } catch (e: any) {
      client.emit('friend_request_error', { message: e.message });
    }
  }
}
