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
import { Logger } from '@nestjs/common';
import { GameService } from './game.service';
import { AuthService } from '../auth/auth.service';

@WebSocketGateway({
  namespace: 'game',
  cors: {
    origin: '*',
    methods: ['GET', 'POST'],
    credentials: true,
  },
})
export class GameGateway
  implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect
{
  private readonly logger = new Logger('GameGateway');

  constructor(
    private readonly gameService: GameService,
    private readonly authService: AuthService,
  ) {}

  @WebSocketServer() io: Server;

  afterInit(server: any): any {}

  async handleConnection(client: Socket) {
    const cookie = client.handshake.headers.cookie;
    const token = cookie
      ?.split('; ')
      .find((c) => c.startsWith('access_token='))
      ?.split('=')[1];
    if (!token) {
      this.logger.warn('Unauthorized connection attempt - no token');
      client.emit('game:error', { message: 'Unauthorized' });
      client.disconnect();
      return;
    }
    try {
      const user = await this.authService.verifyToken(token);
      client.data.user = user;
      this.logger.log(`User ${user.id} connected to game gateway`);
    } catch (e: any) {
      this.logger.error('Token verification failed:', e.message);
      client.emit('game:error', { message: 'Unauthorized' });
      client.disconnect();
    }
  }

  handleDisconnect(client: Socket) {
    if (client.data.user) {
      const userId = client.data.user.id;
      const roomId = this.gameService.getUserRoomId(userId);
      if (roomId) {
        this.logger.log(`User ${userId} disconnected from room ${roomId}`);
        // Notify other players
        client.to(roomId).emit('game:player-disconnected', { userId });
        setTimeout(() => {
          this.gameService.endRoom(roomId);
          this.logger.log(`Room ${roomId} ended after disconnect`);
        }, 5000);
      }
    }
  }

  @SubscribeMessage('join-room')
  handleJoinRoom(
    @MessageBody() body: { room_id: string },
    @ConnectedSocket() client: Socket,
  ): any {
    if (!client.data.user) {
      return { error: 'Unauthorized' };
    }
    const userId = client.data.user.id;
    const player = this.gameService.joinRoom(userId, body.room_id, 'HUMAN');

    client.join(player.roomId);
    this.logger.log(`User ${userId} joined room ${body.room_id}`);
    return player;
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
    this.gameService.handlePlayerInput(userId, body.room_id, body.input);
  }

  @SubscribeMessage('get-snapshot')
  handleGetSnapshot(
    @MessageBody() body: { room_id: string },
    @ConnectedSocket() client: Socket,
  ): any {
    if (!client.data.user) {
      return { error: 'Unauthorized' };
    }
    return this.gameService.getSnapshot(body.room_id);
  }
}
