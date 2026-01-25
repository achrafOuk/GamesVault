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
import {  Socket } from 'socket.io';
import { User } from './entities/user.entity';
import { UsersStatusService } from './users-status.service';

declare module 'socket.io' {
  export interface Socket {
    user: Omit<User,'password'> | null;
  }
}

@WebSocketGateway({ namespace: 'presence', cors: { origin: '*' } })
export class OnlineUserGateway implements OnGatewayConnection, OnGatewayDisconnect, OnGatewayInit
{
  constructor(
    private readonly userStatusService: UsersStatusService,
  ) {}

  private usersSockets: Map<User['id'], Set<Socket['id']>> = new Map();

  // TODO: implement gateway to protect the websocket using jwt
  afterInit(@ConnectedSocket() server: Socket) {}

  getUserSockets(userId: User['id']): Set<Socket['id']> | undefined 
  {
    return this.usersSockets.get(userId);
  }

  async handleDisconnect(client: Socket) {
    this.userStatusService.handleUserDisconnect(client);
  }

  async handleConnection(@ConnectedSocket() client: Socket) {
    this.userStatusService.handleUserConnect(client);
  }
}
