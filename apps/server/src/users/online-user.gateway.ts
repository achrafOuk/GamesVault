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
import { getUserFromSocket, UsersService } from './users.service';
import { User } from './entities/user.entity';
import { AuthService } from '../auth/auth.service';
import { UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { JwtService } from '@nestjs/jwt';

declare module 'socket.io' {
  export interface Socket {
    user: User | null;
  }
}

@WebSocketGateway({ namespace: 'presence', cors: { origin: '*' } })
export class OnlineUserGateway
  implements OnGatewayConnection, OnGatewayDisconnect, OnGatewayInit
{
  constructor(
    private userService: UsersService,
    private jwtService: JwtService,
  ) {}

  private usersSockets: Map<User['id'], Set<Socket['id']>> = new Map();

  afterInit(@ConnectedSocket() server: Socket) {}

  async handleDisconnect(client: Socket) {
    console.log('Client disconnected:', client.user?.id);
    if (client.user) {
      const userId = client.user.id;
      const userSocketsSet = this.usersSockets.get(userId);
      if (userSocketsSet) {
        userSocketsSet.delete(client.id);
        console.log('Remaining sockets for user', userId, ':', userSocketsSet);
        if (userSocketsSet.size === 0) {
          this.usersSockets.delete(userId);
          await this.userService.setUserOffline(userId);
        }
      }
    }
  }

  async handleConnection(@ConnectedSocket() client: Socket) {
    try {
      const token = getUserFromSocket(client);
      if (!token) throw new Error('No access token found in cookies');

      const payload = await this.jwtService.decode(token);
      const userId = payload['id'];

      client.user = await this.userService.findOne(userId);
      const userSocketsSet = this.usersSockets.get(userId);
      if (userSocketsSet) {
        userSocketsSet.add(client.id);
      } else {
        this.usersSockets.set(userId, new Set([client.id]));
      }
      await this.userService.setUserOnline(userId);
    } catch (err) {
      console.error('WebSocket connection error:', err.message);
      client.disconnect();
    }
  }
}
