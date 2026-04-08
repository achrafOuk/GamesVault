import { CanActivate, ExecutionContext, Injectable } from "@nestjs/common";
import { AuthService } from "../auth.service";
import { Socket } from "socket.io";

@Injectable()
export class WsGuardGuard implements CanActivate {
	constructor(private readonly authService: AuthService) {}

	async canActivate(context: ExecutionContext): Promise<boolean> {
		const client: Socket = context.switchToWs().getClient();
		return this.authenticateClient(client);
	}

	async authenticateClient(socket: Socket): Promise<boolean> {
		try {
			const cookie = socket.handshake.headers.cookie;
			const token = cookie
				?.split("; ")
				.find((c) => c.startsWith("access_token="))
				?.split("=")[1];

			if (!token) return false;

			const user = await this.authService.verifyToken(token);
			socket.data.user = user;
			return true;
		} catch {
			return false;
		}
	}
}
