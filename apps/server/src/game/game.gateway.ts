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

@UseGuards(WsJwtAuthGuard)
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
    this.gameService.setUserStatus(user.id, true);
  }

  handleDisconnect(client: Socket) {
    if (client.data.user) {
      const userId = client.data.user.id;
      const roomId = this.gameService.getUserRoomId(userId);
      if (roomId) {
        this.gameService.setUserStatus(userId, false);
        setTimeout(() => {
          // TODO: Add bot if player doesn't reconnect within 5 seconds
          this.logger.log(`Room ${roomId} ended after disconnect`);
        }, 5000);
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
    this.gameService.handlePlayerInput(userId, body.room_id, body.input);
  }

  @SubscribeMessage('get-snapshot')
  async handleGetSnapshot(
    @MessageBody() body: { room_id: string },
    @ConnectedSocket() client: Socket,
  ): Promise<Snapshot | null> {
      if (!client.data.user) {
        return null;
    }
    const snapshot = this.gameService.getSnapshot(body.room_id);
    try {
      if (snapshot.matchResult) {
        await this.gameService.saveMatchResult(snapshot.matchResult, body.room_id);
        client.emit('match_results', snapshot.matchResult);
      }
    } catch (error) {
      // this.logger.error(`Error saving match result for room ${body.room_id}:`, error);
    }

    return snapshot;
  }
}
