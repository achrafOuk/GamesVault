import { ExecutionContext, Injectable } from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";
import { Socket, Server } from "socket.io";
import { WsException } from "@nestjs/websockets";
import { extractJwtFromSocket } from "../utils/jwt-extractor";
import { AuthService } from "../auth.service";

/**
 * Guard for @SubscribeMessage handlers (does NOT run on handleConnection).
 * Optimized to avoid re-verification if user is already attached to socket.
 */
@Injectable()
export class WsJwtAuthGuard extends AuthGuard("jwt") {
	canActivate(context: ExecutionContext): boolean | Promise<boolean> {
		const client = context.switchToWs().getClient<Socket>();
		// If user is already authenticated (via middleware), skip re-verification
		if (client.data?.user) {
			return true;
		}
		// Otherwise, fall back to JWT verification
		return super.canActivate(context) as Promise<boolean>;
	}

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

	handleRequest(
		err: unknown,
		user: any,
		info: unknown,
		context: ExecutionContext,
	) {
		if (err || !user) {
			throw new WsException("Unauthorized");
		}
		const client = context.switchToWs().getClient<Socket>();
		client.data.user = user;
		return user;
	}
}

/**
 * Socket.IO middleware that authenticates on handshake (runs BEFORE handleConnection).
 * Use in afterInit(): registerWsAuthMiddleware(server, authService)
 *
 * Fetches user data and attaches to socket context before handlers execute.
 */
export function registerWsAuthMiddleware(
	server: Server,
	authService: AuthService,
) {
	server.use(async (socket: Socket, next) => {
		try {
			const token = extractJwtFromSocket(socket);
			if (!token) {
				console.log("Unauthorized: no token");
				return next(new Error("Unauthorized: no token"));
			}
			// Verify token and fetch user data
			const user = await authService.verifyToken(token);
			if (!user) throw new Error("");
			socket.data.user = user;
			next();
		} catch (err) {
			console.log("Unauthorized: invalid token", err);
			next(new Error("Unauthorized: invalid token"));
		}
	});
}
