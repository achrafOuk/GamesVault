import {
  ConnectedSocket,
  MessageBody,
  OnGatewayConnection,
  OnGatewayDisconnect,
  OnGatewayInit,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Logger, UseGuards } from '@nestjs/common';
import { GameService } from './game.service';
import { AuthService } from '../auth/auth.service';
import { WsJwtAuthGuard, registerWsAuthMiddleware } from '../auth/guards/ws-jwt-auth.guard';
import { Snapshot } from '@ft_transcendence/shared';
import { WsThrottlerGuard } from 'src/guards/ws-throttler-guard';
import { Throttle } from '@nestjs/throttler';

@UseGuards(WsThrottlerGuard)
@Throttle({default: { ttl: 1000, limit: 80}})
@UseGuards(WsJwtAuthGuard)
@WebSocketGateway({
  namespace: 'game',
  cors: {
    origin: process.env.CORS_ORIGIN,
    methods: ['GET', 'POST'],
    credentials: true,
  },
})
export class GameGateway
  implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect
{
  private readonly logger = new Logger('GameGateway');
  @WebSocketServer()
  server!: Server;

  constructor(
    private readonly gameService: GameService,
    private readonly authService: AuthService,
  ) {}

  afterInit(server: Server) {
    registerWsAuthMiddleware(server, this.authService);
  }

  async handleConnection(client: Socket) {
    // client.data.user is set by the Socket.IO auth middleware
    const user = client.data.user;
    if (!user) return;
    this.gameService.onPlayerConnected(user.id);
  }

  handleDisconnect(client: Socket) {
    if (client.data.user) {
      const userId = client.data.user.id;
      const roomId = this.gameService.getUserRoomId(userId);
      if (roomId) {
        this.gameService.onPlayerDisconnected(userId);
        this.logger.log(`Player ${userId} disconnected from room ${roomId}`);
      }
    }
  }

  @SubscribeMessage('input')
  handleInput(
    @MessageBody() body: { room_id: string; input: any },
    @ConnectedSocket() client: Socket,
  ): any {
    if (!client.data.user) {
      return { error: 'Unauthorized' };
    }
    const userId = client.data.user.id;
    try {
      if (!this.gameService.handlePlayerInput(userId, body.room_id, body.input))
        throw new Error(`room not found or player not in room ${body.room_id}`);
    } catch (error) {
      // this.logger.error(`Error handling player input for user ${userId}:`, error);
      client.emit('error', 'Error processing input');
      client.disconnect();
      return;
    }
  }

  @SubscribeMessage('joinRoom')
  async onJoinRoom(
    @MessageBody() room: string,
    @ConnectedSocket() client: Socket,
  ) {
    if (client.data.user) {
      client.join(room);
      this.logger.log(`Client ${client.data.user.id} joined room ${room}`);
    }
  }

  @SubscribeMessage('leaveRoom')
  async onLeaveRoom(
    @MessageBody() room: string,
    @ConnectedSocket() client: Socket,
  ) {
    if (client.data.user) {
      client.leave(room);
      this.logger.log(`Client ${client.data.user.id} left room ${room}`);
    }
  }

  @SubscribeMessage('get-snapshot')
  async handleGetSnapshot(
    @MessageBody() body: { room_id: string },
    @ConnectedSocket() client: Socket,
  ): Promise<Snapshot | null> {
      if (!client.data.user) {
        return null;
    }
    try {
      const snapshot = this.gameService.getSnapshot(body.room_id);
      if (!snapshot)
        throw new Error(`room not found ${body.room_id}`);
      return snapshot;
    } catch (error) {
      client.emit('error', 'Error retrieving game snapshot');
      client.disconnect();
      return null;
    }

  }
}
