import { Injectable } from '@nestjs/common';
import { UserDto } from './dto/user.dto';

import {  UsersService } from './users.service';
import { AuthService } from 'src/auth/auth.service';

import { Socket } from 'socket.io';

export const getUserFromSocket = (client: Socket) => {
  const cookie = client.handshake.headers.cookie;
  return cookie
    ?.split('; ')
    .find((c) => c.startsWith('access_token='))
    ?.split('=')[1];
};

@Injectable()
export class UsersStatusService 
{
  constructor(
    private userService: UsersService,
    private authService: AuthService,
  ) { }
  private usersSockets: Map<UserDto['id'], Set<Socket['id']>> = new Map();

  getUserSockets(userId: UserDto['id']): Set<Socket['id']> | undefined 
  {
    return this.usersSockets.get(userId);
  }

  async handleUserConnect(client: Socket)
  {
    try {
      // parse the token manually from the cookie
      const token = getUserFromSocket(client);
      if (!token) throw new Error('no access token found in cookies');
      // verify if the token and the user exists
      client.user = await this.authService.verifyToken(token);
      //client!.user!.id cannot be null 
      const userid = client!.user!.id;
      const usersocketsset = this.usersSockets.get(userid);
      if (usersocketsset) {
        usersocketsset.add(client.id);
      } else {
        this.usersSockets.set(userid, new Set([client.id]));
      }
      await this.userService.setUserOffline(userid);
    } catch (err) {
      console.error('websocket connection error:', err.message);
      client.disconnect();
    }
  }

  async handleUserDisconnect(client: Socket) {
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
}


