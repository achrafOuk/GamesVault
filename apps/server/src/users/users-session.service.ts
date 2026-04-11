import { Injectable } from '@nestjs/common';
import { UserDto } from './dto/user.dto';

import { UsersService } from './users.service';
import { AuthService } from 'src/auth/auth.service';

import { Socket } from 'socket.io';
import { extractJwtFromSocket } from 'src/auth/utils/jwt-extractor';

interface UserSession {
  userId: UserDto['id'];
  sockets: Set<Socket['id']>;
  status: 'online' | 'offline' | 'in_game';
  lastActive: Date | null;
  teamId: number | null;
  roomId: string | null;
}

@Injectable()
export class UsersSessionService {
  private usersSockets: Map<UserDto['id'], UserSession> = new Map();
  private readonly instanceId = Math.random().toString(36).substring(7);
  private presenceServer: { emit: (event: string, data: any) => void } | null = null;
  constructor(
    private userService: UsersService,
    private authService: AuthService,
  ) {}

  public setPresenceServer(server: { emit: (event: string, data: any) => void }) {
    this.presenceServer = server;
  }

  private broadcastStatus(userId: number, status: string) {
    this.presenceServer?.emit('status_changed', { userId, status });
  }

  public async handleUserConnect(client: Socket) {
    try {
      const token = extractJwtFromSocket(client);
      if (!token) throw new Error('no access token found');
      client.user = await this.authService.verifyToken(token);
      //client!.user!.id cannot be null
      const userid = client!.user!.id;
      const user_session = this.usersSockets.get(userid);
      if (user_session) {
        user_session.userId = userid;
        user_session.sockets.add(client.id);
        user_session.lastActive = new Date();
        user_session.status = 'online';
        this.usersSockets.set(userid, user_session);
      } else {
        this.usersSockets.set(userid, {
          userId: userid,
          sockets: new Set([client.id]),
          status: 'online',
          lastActive: null,
          teamId: null,
          roomId: null,
        });
      }
      await this.userService.setUserOnline(userid);
    } catch (err) {
      console.error('websocket connection error:', err);
      client.disconnect();
    }
  }

  public getInstanceId() {
    return this.instanceId;
  }

  public async handleUserDisconnect(client: Socket) {
    if (client.user) {
      const userId = client.user.id;
      const user_session = this.usersSockets.get(userId);
      if (user_session) {
        user_session.sockets.delete(client.id);
        if (user_session.sockets.size === 0) {
          this.usersSockets.set(userId, {
            ...user_session,
            status: 'offline',
            lastActive: new Date(),
          });
          await this.userService.setUserOffline(userId);
        }
        this.usersSockets.set(userId, user_session);
      }
    }
  }

  public setUserTeam(userId: UserDto['id'], teamId: number | null) {
    const user_session = this.usersSockets.get(+userId);
    if (!user_session) return;
    user_session.teamId = teamId;
    user_session.status = teamId ? 'in_game' : 'online';
    this.usersSockets.set(+userId, user_session);
    this.broadcastStatus(+userId, user_session.status);
  }

  public setUserRoom(userId: UserDto['id'], roomId: string | null) {
    const user_session = this.usersSockets.get(+userId);
    if (!user_session) return;
    user_session.roomId = roomId;
    this.usersSockets.set(+userId, user_session);
  }

  public getUserSession(userId: UserDto['id']) {
    return this.usersSockets.get(userId) || null;
  }

} 
