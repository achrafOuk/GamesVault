import { UseGuards } from "@nestjs/common";
import {
	MessageBody,
	OnGatewayConnection,
	OnGatewayDisconnect,
	OnGatewayInit,
	SubscribeMessage,
	WebSocketGateway,
	WebSocketServer,
} from "@nestjs/websockets";

import { Server, Socket } from "socket.io";
import { ExplodingkittensService } from "./explodingkittens.service";
import type { ExplodingkittensroomsService } from "./explodingkittensrooms.service";
import { WsGuardGuard } from "src/auth/guards/ws-guard.guard";
import type { CardType, MakeMove, Player } from "@ft_transcendence/shared";
import { UsersSessionService } from "src/users/users-session.service";
import { BroadcasterService } from "src/shared/broadcaster/broadcaster.service";
import { MakeMoveValidationPipe } from "./pipes/make-move.pipe";
import { SelectPlayerValidationPipe } from "./pipes/select-player.pipe";
import { NameCardValidationPipe } from "./pipes/name-card.pipe";
import type { NameCardPayload } from "./pipes/name-card.pipe";

@UseGuards(WsGuardGuard)
@WebSocketGateway({
	namespace: "explotion-kittens",
	cors: {
		origin: ["http://localhost:3001"],
		methods: ["GET", "POST"],
		credentials: true,
	},
})
export class ExplodingkittendsGateway
	implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect
{
	@WebSocketServer() server!: Server;
	private readonly roomCountdownIntervals = new Map<
		number,
		ReturnType<typeof setInterval>
	>();

	constructor(
		private gameService: ExplodingkittensService,
		private wsAuthMiddleware: WsGuardGuard,
		private userSessionService: UsersSessionService,
		private broadcaster: BroadcasterService,
	) {}

	afterInit(server: Server) {
		this.broadcaster.bindServer(server);
	}

	private stopRoomCountdown(roomId: number) {
		const id = this.roomCountdownIntervals.get(roomId);
		if (id != null) {
			clearInterval(id);
			this.roomCountdownIntervals.delete(roomId);
		}
	}

	private flushPendingDeathEvents(roomId: number) {
		const room = this.gameService.getRoom(roomId);
		for (const e of room.pullPendingDeathEvents()) {
			this.broadcaster.broadcastToRoom(`roomId-${roomId}`, "game:player_died", e);
		}
	}

	private startRoomCountdown(roomId: number) {
		if (this.roomCountdownIntervals.has(roomId)) {
			return;
		}
		const interval = setInterval(() => {
			let room: ExplodingkittensroomsService;
			try {
				room = this.gameService.getRoom(roomId);
			} catch {
				this.stopRoomCountdown(roomId);
				return;
			}
			const tick = room.tickTurnTimers();
			this.broadcaster.broadcastToRoom(
				`roomId-${roomId}`,
				"game:countdown_update",
				tick.countdownUpdate,
			);
			this.flushPendingDeathEvents(roomId);
			if (tick.nopeTimerRefuseResult != null) {
				this.applyNopeRefuseResult(room, roomId, tick.nopeTimerRefuseResult);
				this.flushPendingDeathEvents(roomId);
			}
			this.broadcastGameStatus(roomId);
			if (tick.gameEnded || room.isGameEnded()) {
				this.handleGameEndedForRoom(roomId);
			}
		}, 1000);
		this.roomCountdownIntervals.set(roomId, interval);
	}

	private applyNopeRefuseResult(
		room: ExplodingkittensroomsService,
		roomId: number,
		result: unknown,
	) {
		if (result == null || typeof result !== "object") {
			return;
		}
		if ("error" in result) {
			return;
		}
		if (
			"action" in result &&
			(result as { action: string }).action ===
				"waiting_for_play_or_not_nope_button"
		) {
			this.broadcastWaitingForPlayOrNotNopeButton(room);
			return;
		}
		const current_player = room.getCurrentPlayerWhoIsPLaying();
		this.handleGameAction(
			result as Record<string, unknown>,
			room,
			current_player.id,
			roomId,
		);
	}

	validateRoomConnection(client: Socket) {
		const user = client.data.user;
		if (!user) {
			client.emit("game:error", { error: "An external error has occurred" });
			client.disconnect();
			return;
		}
		////////console.log("create room for user:", user.id);
		// TODO: Need to fix that the id of the room is not the the one exists in the url in frontend
		const userId = user.id;
		const roomId = this.gameService.getPlayerRoom(parseInt(userId));
		if (roomId === undefined) {
			this.broadcastGameData(userId, "game:error", {
				error: "room does not exists",
			});
			client.disconnect();
			return;
		}
		return roomId;
	}

	async handleConnection(client: Socket) {
		const isAuthenticated = await this.wsAuthMiddleware.authenticateClient(client);
		if (!isAuthenticated) {
			client.emit("game:error", { error: "Unauthorized" });
			client.disconnect();
			return;
		}
		const roomId = this.validateRoomConnection(client);
		if (roomId === undefined) {
			return;
		}
		// handle user connection
		const userId = client.data.user.id;

		const room = this.gameService.getRoom(roomId);
		await this.userSessionService.handleUserConnect(client);
		const gameData = room.getGameData(userId);
		client.join(`roomId-${roomId}`);
		this.broadcastGameData(Number(userId), "game:init", gameData as object);

		// const game_status = await this.gameService.handleGameStart(roomId, userId);
		const game_status = await this.gameService.getGameStatus(roomId, userId);
		// //console.log("game status:", game_status);
		if (game_status === "waiting") {
			// Check if all expected players have joined the room
			const socketsInRoom = await this.server
				.in(`roomId-${roomId}`)
				.fetchSockets();
			const allJoined = await this.gameService.waitForAllPLayerToJoin(
				roomId,
				socketsInRoom,
			);
			if (!allJoined) {
				return;
			}
		}
		await this.gameService.handleGameStart(roomId, userId);
		if (game_status === "start") {
			this.broadcaster.broadcastToRoom(`roomId-${roomId}`, "game:game_ready", {});
			this.startRoomCountdown(roomId);
		} else if (game_status === "ongoing") {
			this.startRoomCountdown(roomId);
			const player_status =
				await this.gameService.getPlayerStatusAfterReconnection(
					roomId,
					client.data.user.id,
				);
			if (
				player_status != null &&
				"status" in player_status &&
				player_status.status != null
				// && player_status.status !== ""
			) {
				this.broadcastGameData(
					userId,
					player_status.status,
					player_status.payload as object,
				);
			}
		}
		this.broadcastGameStatus(roomId);
		// init game status
	}

	// TODO: this can be inside a service
	async handleDisconnectClient(client: Socket, userId: string) {
		// todo: need to add timecout and disconect the player if he doesn't reconnect within some seconds
		if (client.data.user == null) {
			return;
		}

		const roomId = this.gameService.getPlayerRoom(parseInt(userId))!;
		const room = [...client.rooms].filter((r) =>
			r.startsWith(`roomId-${roomId}`),
		);
		if (room && room.length > 0) {
			client.leave(room[0]);
		}
		this.gameService
			.getRoom(roomId)
			.setPlayerStatus(parseInt(userId), "offline");
	}

	async handleDisconnect(client: Socket) {
		await this.userSessionService.handleUserDisconnect(client);

		const userId = client.data.user?.id;
		if (!userId) return;
		const roomId = this.gameService.getPlayerRoom(parseInt(userId));
		if (roomId === undefined) {
			return;
		}
		const room = this.gameService.getRoom(roomId);
		if (room.getPlayerTime(userId) > 0) return;
		await this.handleDisconnectClient(client, userId);
		this.broadcaster.broadcastToRoom(`roomId-${roomId}`, "game:player_disconnected", { playerId: Number(userId) });
		// todo: need to send game end if every player died
		this.broadcastGameStatus(roomId);
	}

	// event that handle the player select player for (favor, 2 of a kind, 3 of a kind)
	@SubscribeMessage("game:select_player")
	handleSelectPlayer(
		client: Socket,
		@MessageBody(new SelectPlayerValidationPipe()) selectedPlayerId: Player["id"],
	) {
		const user = client.data.user;
		if (!user) {
			return;
		}
		const ctx = this.gameService.getRoomContext(user.id);
		if (!ctx) {
			this.broadcastGameData(Number(user.id), "game:error", {
				error: "room does not exists",
			});
			client.disconnect();
			return;
		}
		const { room, roomId } = ctx;
		const gameData = room.selectPlayer(user.id, selectedPlayerId);
		if (typeof gameData === "object" && "error" in gameData) {
			return this.broadcastGameData(Number(user.id), "game:error", {
				error: gameData.error,
			});
		}

		if (typeof gameData === "object" && "action" in gameData) {
			switch (gameData.action) {
				case "resolved_two_of_a_kind":
					return this.broadcastGameStatus(roomId);

				case "name_card":
					this.broadcastGameData(user.id, "game:name_card", {
						cards: room.getValidCardNames(),
					});
					return;
				case "favor":
					if (!gameData.canAttack) {
						room.setPlayerStatus(selectedPlayerId, "waiting");
						room.setPlayerStatus(user.id, "thinking");
					} else {
						room.setPlayerStatus(selectedPlayerId, "select_card_to_give");
						room.setPlayerStatus(user.id, "waiting_for_favor_card");
						this.broadcastGameData(
							selectedPlayerId,
							"game:select_give_card",
							{},
						);
						this.broadcastGameData(user.id, "game:wait_for_favor_card", {});
					}
			}
		}
		this.broadcastGameStatus(roomId);
	}

	@SubscribeMessage("game:name_card")
	async handleNameCard(
		client: Socket,
		@MessageBody(new NameCardValidationPipe()) data: NameCardPayload,
	) {
		const user = client.data.user;
		if (!user) return;
		const ctx = this.gameService.getRoomContext(user.id);
		if (!ctx) {
			this.broadcastGameData(Number(user.id), "game:error", {
				error: "room does not exists",
			});
			client.disconnect();
			return;
		}
		const { room, roomId } = ctx;
		if (!room.canPlayerTakeAction(Number(user.id))) {
			this.broadcastGameData(Number(user.id), "game:error", {
				error: "cannot take action",
			});
			return;
		}
		const result = room.resolveNameCard(
			user.id,
			data.selected_card_name as CardType,
		);
		if (typeof result === "object" && "error" in result) {
			return this.broadcastGameData(Number(user.id), "game:error", {
				error: result.error,
			});
		}
		this.flushPendingDeathEvents(roomId);
		if (room.isGameEnded()) {
			await this.handleGameEnded(client);
			return;
		}

		this.broadcastGameStatus(roomId);
	}

	async handleGameEnded(client: Socket) {
		const roomId = this.gameService.getPlayerRoom(
			parseInt(client.data.user.id),
		);
		if (roomId === undefined) return;
		await this.handleGameEndedForRoom(roomId);
	}

	private async handleGameEndedForRoom(roomId: number) {
		this.stopRoomCountdown(roomId);
		let room: ExplodingkittensroomsService;
		try {
			room = this.gameService.getRoom(roomId);
		} catch {
			return;
		}
		const players = room.getPlayers();
		players.forEach((player) => {
			const gameResult = room.getGameOrder();
			this.broadcaster.broadcastPayloadToUser(player.id, "game:game_result", gameResult);
		});
		this.gameService.closeRoom(roomId);
		const socketsInRoom = await this.server
			.in(`roomId-${roomId}`)
			.fetchSockets();
		socketsInRoom.forEach((socket) => {
			socket.leave(`roomId-${roomId}`);
			socket.disconnect(true);
		});
		this.server.in(`roomId-${roomId}`).disconnectSockets(true);
	}

	broadcastGameData(playerId: number, event: string, data: object) {
		this.broadcaster.broadcastPayloadToUser(playerId, event, data);
	}

	broadcastGameStatus(roomId: number) {
		const room = this.gameService.getRoom(roomId);
		const players = room.getPlayers();
		players.forEach((player) => {
			const playerData = room.getGameData(player.id);
			this.broadcastGameData(player.id, "game:update", playerData);
		});
	}

	handleGameAction(gameData: any, room: any, userId: number, roomId: number) {
		if (
			gameData.action === "favor" ||
			gameData.action === "two_of_a_kind" ||
			gameData.action === "three_of_a_kind"
		) {
			const otherPlayers = room.getOtherPlayersInTheRoom(userId);
			room.setPlayerStatus(userId, "select_player");
			const payload = { players: otherPlayers, action: gameData.action };
			this.broadcastGameData(userId, "game:select_player", payload);
		}
		if (gameData.action === "see_future" && "cards" in gameData) {
			// display 3 cards to the player
			const payload = gameData.cards;
			this.broadcastGameData(userId, "game:see_future", payload);
		} else if (
			gameData.action === "waiting_for_play_or_not_nope_button" &&
			"cards" in gameData
		) {
			if (!gameData || !("playerId" in gameData)) return;
			this.broadcastWaitingForPlayOrNotNopeButton(room);
		}
	}

	@SubscribeMessage("game:refuse_play_nope")
	refusePlayNope(client: Socket) {
		const user = client.data.user;
		if (!user) {
			return;
		}
		const playerId = Number(user.id);
		const roomId = this.gameService.getPlayerRoom(playerId);
		if (roomId === undefined) {
			this.broadcastGameData(playerId, "game:error", {
				error: "room does not exists",
			});
			client.disconnect();
			return;
		}
		const room = this.gameService.getRoom(roomId);
		if (!room.canPlayerTakeAction(playerId)) {
			this.broadcastGameData(playerId, "game:error", {
				error: "player is dead",
			});
			return;
		}
		const result = room.handleRefuseToPlayNope(playerId);
		if (result != null && typeof result === "object" && "error" in result) {
			this.broadcastGameData(playerId, "game:error", {
				error: (result as { error: string }).error,
			});
			return;
		}
		this.applyNopeRefuseResult(room, roomId, result);
		this.flushPendingDeathEvents(roomId);
		this.broadcastGameStatus(roomId);
	}

	@SubscribeMessage("game:play_nope")
	playerNope(client: Socket) {
		const user = client.data.user;
		if (!user) {
			return;
		}
		const playerId = Number(user.id);
		const roomId = this.gameService.getPlayerRoom(playerId);
		if (roomId === undefined) {
			this.broadcastGameData(playerId, "game:error", {
				error: "room does not exists",
			});
			client.disconnect();
			return;
		}
		const room = this.gameService.getRoom(roomId);
		if (!room.canPlayerTakeAction(playerId)) {
			this.broadcastGameData(playerId, "game:error", {
				error: "player is dead",
			});
			return;
		}
		const result = room.handlePlayerNope(playerId);
		if (typeof result === "object" && "error" in result) {
			return this.broadcastGameData(playerId, "game:error", {
				error: (result as { error: string }).error,
			});
		}
		if (result.action === "resolved_nope_card") {
			this.processNopeResolution(roomId, result as { action: string });
		} else this.broadcastWaitingForPlayOrNotNopeButton(room);

		this.flushPendingDeathEvents(roomId);
		this.broadcastGameStatus(roomId);
	}

	@SubscribeMessage("game:play")
	// TODO: handle input validation
	handleUserInput(
		client: Socket,
		@MessageBody(new MakeMoveValidationPipe()) move: MakeMove,
	) {
		const user = client.data.user;
		if (!user) {
			return;
		}
		const playerId = Number(user.id);
		const roomId = this.gameService.getPlayerRoom(playerId);
		if (roomId === undefined) {
			this.broadcastGameData(user.id, "game:error", {
				error: "room does not exists",
			});
			client.disconnect();
			return;
		}
		const room = this.gameService.getRoom(roomId);
		if (!room.canPlayerTakeAction(playerId)) {
			this.broadcastGameData(user.id, "game:error", {
				error: "player is dead",
			});
			return;
		}

		const gameData = room.hanlePlayerMovement(move, playerId);
		console.log("result in ws:", gameData);
		if (move.action === "defuse" || move.action === "ek_explode") {
			if (typeof gameData === "object" && "error" in gameData) {
				return this.broadcastGameData(user.id, "game:error", {
					error: gameData.error,
				});
			}
			this.flushPendingDeathEvents(roomId);
			this.broadcastGameStatus(roomId);
			return this.broadcastGameStatus(roomId);
		}

		if (typeof gameData === "object" && "error" in gameData) {
			if (move.action === "select_card_to_give") {
				return this.broadcastGameData(user.id, "game:favor_card_error", {
					message: gameData.error,
				});
			}
			return this.broadcastGameData(user.id, "game:error", {
				error: gameData.error,
			});
		}

		if (
			typeof gameData === "object" &&
			"action" in gameData &&
			gameData.action === "resolved_favor_card" &&
			"requesterPlayerId" in gameData
		) {
			const requesterPlayerId = gameData.requesterPlayerId;
			if (requesterPlayerId != null) {
				this.broadcaster.broadcastPayloadToUser(requesterPlayerId, "game:resolved_favor_card", {});
			}
		}
		if (
			move.action === "end_turn" &&
			typeof gameData === "object" &&
			gameData.action === "draw_exploding_kitten" &&
			"card" in gameData
		) {
			this.broadcastGameData(user.id, "game:draw_exploding_kitten", {
				card: gameData.card,
			});
			const payload = {
				playerId: room.getPlayer(user.id)?.name,
				card: gameData.card,
			};
			this.broadcaster.broardcastToRoomExceptCurrentClient(
				client,
				`roomId-${roomId}`,
				"game:exploding_kitten_drawn",
				payload,
			);
		}

		if (move.action === "play_card" && typeof gameData === "object") {
			this.handleGameAction(gameData, room, user.id, roomId);
		}
		console.log("game ended:", room.isGameEnded());
		this.flushPendingDeathEvents(roomId);
		if (room.isGameEnded()) {
			return this.handleGameEnded(client);
		}
		this.broadcastGameStatus(roomId);
	}

	private broadcastWaitingForPlayOrNotNopeButton(
		room: ExplodingkittensroomsService,
	) {
		const players = room.getPlayers();
		players.forEach((player) => {
			if (room.playerHasNopeCard(player.id)) {
				this.broadcastGameData(
					player.id,
					"game:waiting_for_play_or_not_nope_button",
					{},
				);
			}
		});
	}

	private resetPlayersStatusAfterNope(room: ExplodingkittensroomsService) {
		const current_player = room.getCurrentPlayerWhoIsPLaying();
		room.setPlayerStatus(current_player.id, "thinking");
		const opponents = room.getOtherPlayersInTheRoom(current_player.id);
		opponents.forEach((player) => {
			room.setPlayerStatus(player.id, "waiting");
		});
	}

	private processNopeResolution(roomId: number, result: { action: string }) {
		const room = this.gameService.getRoom(roomId);
		if (result.action === "waiting_for_play_or_not_nope_button") {
			this.broadcastWaitingForPlayOrNotNopeButton(room);
			this.flushPendingDeathEvents(roomId);
			this.broadcastGameStatus(roomId);
			return;
		}
		this.resetPlayersStatusAfterNope(room);
		if (result.action === "resolved_nope_card") {
			const resolveResult = room.resolveActiveCardStack();
			if (typeof resolveResult === "object" && "error" in resolveResult) {
				this.flushPendingDeathEvents(roomId);
				this.broadcastGameStatus(roomId);
				return;
			}
			if (resolveResult.action === "resolved_active_card_stack") {
				this.emitResolvedStackCardEffects(
					room,
					resolveResult.effect,
					resolveResult.originPlayerId,
				);
			}
		}
		this.flushPendingDeathEvents(roomId);
		this.broadcastGameStatus(roomId);
	}

	private emitResolvedStackCardEffects(
		room: ExplodingkittensroomsService,
		effect: unknown,
		originPlayerId: number,
	) {
		if (effect == null || typeof effect !== "object" || !("action" in effect)) {
			return;
		}
		room.clearActiveCardStack();
		const e = effect as { action: string; cards?: unknown };
		if (
			e.action === "favor" ||
			e.action === "two_of_a_kind" ||
			e.action === "three_of_a_kind"
		) {
			const otherPlayers = room.getOtherPlayersInTheRoom(originPlayerId);
			room.setPlayerStatus(originPlayerId, "select_player");
			this.broadcastGameData(originPlayerId, "game:select_player", {
				players: otherPlayers,
				action: e.action,
			});
		}

		if (e.action === "see_future" && "cards" in e && e.cards) {
			this.broadcastGameData(originPlayerId, "game:see_future", e.cards);
		}
	}
}
