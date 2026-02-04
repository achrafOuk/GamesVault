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
import { Public } from '../auth/decorators/public.decorator';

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

  constructor(private readonly gameService: GameService) {}

  @WebSocketServer() io: Server;

  afterInit(server: any): any {}

  handleConnection(client: any, ...args): any {}

  handleDisconnect(client: any): any {}

  @SubscribeMessage('join-room')
  handleJoinRoom(
    @MessageBody() body: any,
    @ConnectedSocket() client: Socket,
  ): any {
    const player = this.gameService.joinRoom(
      body.player_id,
      body.room_id,
      'HUMAN',
    );

    client.join(player.roomId);
    return player;
  }

  @SubscribeMessage('input')
  handleInput(
    @MessageBody() body: any,
    @ConnectedSocket() client: Socket,
  ): any {
    this.gameService.handlePlayerInput(
      body.player_id,
      body.room_id,
      body.input,
    );
  }

  @SubscribeMessage('get-snapshot')
  handleGetSnapshot(
    @MessageBody() body: any,
    @ConnectedSocket() client: Socket,
  ): any {
    // console.log('received get-snapshot for room:', body.room_id);
    return this.gameService.getSnapshot(body.room_id);
  }
}
