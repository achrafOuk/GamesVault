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
import { WsGuardGuard } from 'src/auth/guards/ws-guard.guard';

@WebSocketGateway({
  namespace: 'explotion-kittens',
  cors: {
    origin: 'http://localhost:3001',
    methods: ['GET', 'POST'],
    credentials: true,
  },
})
export class ExplodingkittendsGateway implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect
{

  @WebSocketServer() server!: Server;
  constructor( private gameService:ExplodingkittensService ,
     private wsAuthMiddleware: WsGuardGuard, 
  ) { }
  afterInit(server: any) {
    server.use(this.wsAuthMiddleware.create())
  }

  async handleConnection(client: Socket) {
    // client.data.user is set by the Socket.IO auth middleware
    const user = client.data.user;
    if (!user) 
    {
      console.log('user:', user);
      return;
    }
    const roomId = this.gameService.getPlayerRoom(parseInt(user.id));
    console.log("room in ek:", roomId);
    if (roomId === undefined)
    {
      client.emit("game:error", {error: "room does not exists"})
      console.log("game:error", {error: "room does not exists"});
      client.disconnect();
      return;
    }
    const gameData = this.gameService.getRoom(roomId).getGameData(client.data.user.id);
    client.join(`roomId-${roomId}`);
    console.log("handle connection")
    client.emit('game:init', gameData)
    console.log('game data:', gameData);
    // this.server.to(`roomId-${roomId}`).emit('game:init', gameData)
  }

  handleDisconnect(client: Socket) {
  }

  
}
