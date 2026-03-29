import { Player } from "@ft_transcendence/shared";
import { Injectable } from "@nestjs/common";

import { Server, Socket } from "socket.io";
import { UsersSessionService } from "src/users/users-session.service";

@Injectable()
export class BroadcasterService {
	private server: Server;

	constructor(private userSessionService: UsersSessionService) {}

	bindServer(server: Server) {
		this.server = server;
	}

	getUserSockets(playerId: Player["id"]) {
		return this.userSessionService.getUserSession(playerId)?.sockets;
	}

	broadcastPayloadToUser<T>(userId: number, event: string, data: T) {
		const sockets = this.getUserSockets(userId);
		sockets?.forEach((socketId: string) => {
			this.server.to(socketId).emit(event, data);
		});
	}

	broadcastToRoom<T>(roomId: string, event: string, payload: T) {
		this.server.to(roomId).emit(event, payload);
	}
}
