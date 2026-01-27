import {
  ConnectedSocket,
  OnGatewayConnection,
  OnGatewayDisconnect,
  OnGatewayInit,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { User } from './entities/user.entity';
import { UsersSessionService } from './users-session.service';

declare module 'socket.io' {
  export interface Socket {
    user: Omit<User, 'password'> | null;
  }
}

@WebSocketGateway({ namespace: 'presence', cors: { origin: '*' } })
export class UsersSessionGateway
  implements OnGatewayConnection, OnGatewayDisconnect, OnGatewayInit
{
  @WebSocketServer()
  server: Server;
  constructor(private readonly userSessionService: UsersSessionService) {}

  // TODO: implement gateway to protect the websocket using jwt
  afterInit(@ConnectedSocket() server: Socket) {}

  async handleDisconnect(client: Socket) {
    try {
      console.log('user in socket: ', client.user);
      await this.userSessionService.handleUserDisconnect(client);
      this.server.emit('disconnected', client.user?.id);
    } catch (e) {}
  }

  async handleConnection(@ConnectedSocket() client: Socket) {
    try {
      await this.userSessionService.handleUserConnect(client);
      this.server.emit('connected', client.user?.id);
    } catch (e) {}
  }
}
