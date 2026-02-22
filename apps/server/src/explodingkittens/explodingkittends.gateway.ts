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
import { ExplodingkittensService } from './explodingkittens.service';

@WebSocketGateway({ namespace: 'explotion-kittens',
  cors: {
    origin: '*',
    methods: ['GET', 'POST'],
    credentials: true,
  },
 })
export class ExplodingkittendsGateway implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect
{

  @WebSocketServer() server!: Server;
  constructor(
    private gameService:ExplodingkittensService
  )
  {

  }

  afterInit(server: any) {
  }

  async handleConnection(client: Socket) {
    // client.data.user is set by the Socket.IO auth middleware
    const user = client.data.user;
    if (!user) return;
    const roomId = this.gameService.getPlayerRoom(user.id);
    if (!roomId)
    {
      client.emit("game:error", {error: "room does not exists"})
      return;
    }
    const gameData = this.gameService.getRoom(roomId).getGameData(client.data.user.id);
    client.join(`roomId-${roomId}`);
    console.log("handle connection")
    // client.r
    this.server.to(`roomId-${roomId}`).emit('game:init', gameData)
  }

  handleDisconnect(client: Socket) {
  }

  
}
