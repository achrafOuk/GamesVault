import { Player } from "@ft_transcendence/shared";
import { Injectable } from "@nestjs/common";

import { Server, Socket } from "socket.io";
import { UsersSessionService } from "src/users/users-session.service";

@Injectable()
export class BroadcasterService {
	private server!: Server;

	constructor(private userSessionService: UsersSessionService) {}

	bindServer(server: Server) {
		this.server = server;
	}

	getUserSockets(playerId: Player["id"]) {
		return this.userSessionService.getUserSession(playerId)?.sockets;
	}

	broadcastPayloadToUser(userId: number, event: string, data: any) {
		const sockets = this.getUserSockets(userId);
		sockets?.forEach((socketId: string) => {
			this.server.to(socketId).emit(event, data);
		});
	}

	broadcastToRoom(roomId: string, event: string, payload: any) {
		this.server.to(roomId).emit(event, payload);
	}

	broardcastToRoomExceptCurrentClient(
		client: Socket,
		roomId: string,
		event: string,
		payload: any,
	) {
		client.to(roomId).emit(event, payload);
	}

	broardcastToSneder(client: Socket, event: string, payload: any) {
		client.emit(event, payload);
		// client.to(roomId).emit(event, payload);
	}
}
