import { Injectable } from '@nestjs/common';
import { AuthService } from '../auth.service';
import { Socket } from 'socket.io';

@Injectable()
export class WsGuardGuard {

  constructor(private readonly authService: AuthService) {}
  create() {
    return async (socket: Socket, next: (err?: Error) => void) => {
      try {
        // console.log('socket cookie:', socket.handshake.headers.cookie);
        const cookie = socket.handshake.headers.cookie;
        const token = cookie
          ?.split('; ')
          .find(c => c.startsWith('access_token='))
          ?.split('=')[1];

        if (!token) {
          return next(new Error('UNAUTHORIZED'));
        }
        const user = await this.authService.verifyToken(token);
        // Set user data on socket for use in gateway handlers
        socket.data.user = user;
        next();
      } catch {
        next(new Error('UNAUTHORIZED'));
      }
    };
  }
  
}
