import {
  OnGatewayConnection,
  OnGatewayDisconnect,
  OnGatewayInit,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
  WebSocketGateway,
  WebSocketServer
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { User } from './entities/user.entity';
import { UsersSessionService } from './users-session.service';
import { UseGuards } from '@nestjs/common';
import { WsJwtAuthGuard, registerWsAuthMiddleware } from 'src/auth/guards/ws-jwt-auth.guard';
import { AuthService } from 'src/auth/auth.service';
import { WsThrottlerGuard } from 'src/guards/ws-throttler-guard';

declare module 'socket.io' {
  export interface Socket {
    user: Omit<User, 'password'> | null;
  }
}

@UseGuards(WsJwtAuthGuard)
@UseGuards(WsThrottlerGuard)
@WebSocketGateway({ namespace: 'presence', cors: { origin: process.env.CORS_ORIGIN } })
export class UsersSessionGateway
  implements OnGatewayConnection, OnGatewayDisconnect, OnGatewayInit
{
  @WebSocketServer() server!: Server;
  constructor(
    private readonly userSessionService: UsersSessionService,
    private readonly authService: AuthService,
  ) {}

  afterInit(server: Server) {
    registerWsAuthMiddleware(server, this.authService);
    this.userSessionService.setPresenceServer(server);
  }

  async handleDisconnect(client: Socket) {
    try {
      await this.userSessionService.handleUserDisconnect(client);
      this.server.emit('disconnected', client.data.user?.id);
    } catch (e) {}
  }

  async handleConnection(client: Socket) {
    if (!client.data.user) return;
    try {
      await this.userSessionService.handleUserConnect(client);
      this.server.emit('connected', client.data.user?.id);
    } catch (e) {}
  }

  @SubscribeMessage('status_change')
  handleStatusChange(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { status: string },
  ) {
    const userId = client.data?.user?.id ?? client.user?.id;
    if (!userId) return;
    this.server.emit('status_changed', { userId, status: data.status });
  }
}
