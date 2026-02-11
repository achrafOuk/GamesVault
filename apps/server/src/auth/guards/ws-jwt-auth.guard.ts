import { ExecutionContext, Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Socket, Server } from 'socket.io';
import { WsException } from '@nestjs/websockets';
import { extractJwtFromSocket } from '../utils/jwt-extractor';
import { AuthService } from '../auth.service';

/**
 * Guard for @SubscribeMessage handlers (does NOT run on handleConnection).
 */
@Injectable()
export class WsJwtAuthGuard extends AuthGuard('jwt') {
  getRequest(context: ExecutionContext): Record<string, any> {
    const client = context.switchToWs().getClient<Socket>();
    const token = extractJwtFromSocket(client);
    return {
      headers: {
        authorization: token ? `Bearer ${token}` : undefined,
      },
      cookies: {},
    };
  }

  handleRequest(err: unknown, user: any, info: unknown, context: ExecutionContext) {
    if (err || !user) {
      throw new WsException('Unauthorized');
    }
    const client = context.switchToWs().getClient<Socket>();
    client.data.user = user;
    return user;
  }
}

/**
 * Socket.IO middleware that authenticates on handshake (runs BEFORE handleConnection).
 * Use in afterInit(): registerWsAuthMiddleware(server, authService)
 */
export function registerWsAuthMiddleware(server: Server, authService: AuthService) {
  server.use(async (socket: Socket, next) => {
    try {
      const token = extractJwtFromSocket(socket);
      if (!token) {
        return next(new Error('Unauthorized: no token'));
      }
      const user = await authService.verifyToken(token);
      socket.data.user = user;
      next();
    } catch (err) {
      next(new Error('Unauthorized: invalid token'));
    }
  });
}