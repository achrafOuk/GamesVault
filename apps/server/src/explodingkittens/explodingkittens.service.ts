import { Injectable } from "@nestjs/common";
import { ExplodingkittensroomsService } from "./explodingkittensrooms.service";
import {
	DecorateAcknowledgementsWithMultipleResponses,
	DefaultEventsMap,
} from "node_modules/socket.io/dist/typed-events";
import { RemoteSocket } from "socket.io";
import { gameResult, GamesService } from "../games/games.service";
import { AchievementCheckerFactory } from "../achievements/checkers/achievement-checker-factory";
import { check } from "zod";
import { extend } from "zod/mini";
import { UserDto } from "../users/dto/user.dto";

export interface User extends Pick<UserDto, "profilePic"> {
	id: number;
	name: string;
}

@Injectable()
export class ExplodingkittensService {
	private rooms: Map<number, ExplodingkittensroomsService> = new Map();
	private roomCounter: number = 0;
	constructor(
		private readonly gamesService: GamesService,
		private readonly checkerFactory: AchievementCheckerFactory,
	) {}

	private createRoomId() {
		return this.roomCounter++;
	}

	public createRoom(players: User[]) {
		const roomId = this.createRoomId();
		const new_room = new ExplodingkittensroomsService(roomId, players);
		this.rooms.set(roomId, new_room);
		return roomId;
	}

	public getRoom(roomId: number) {
		const room = this.rooms.get(roomId);
		if (!room) throw new Error("Room not found");
		return room;
	}

	public async closeRoom(roomId: number) {
		// TODO: store the result here
		const room = this.rooms.get(roomId);
		if (!room) return;
		const match_result: gameResult = {
			game: "exploding-kittens",
			data: room.getGameOrder(),
		};
		console.log("match:", match_result);
		const match = await this.gamesService.saveGameResult(match_result);
		console.log("match:", match);
		this.rooms.delete(roomId);
		// check achievements
		const checker = this.checkerFactory.getChecker("exploding_kittens");
		const users = match_result.data.map((p) => p.id);
		await checker.checkAchievements(users);
	}

	public getRoomById(roomId: number) {
		return this.rooms.get(roomId);
	}

	// put this in match making service later
	public getActivePlayerRoom(playerId: number)
	{
		for (const [roomId, room] of this.rooms) {
			const isPlayerRoom = room
				.getRoomPlayers()
				.findIndex((player) => player.id === playerId && player.status !== "dead" && player.status !== "offline");
			if (isPlayerRoom !== -1) {
				return roomId;
			}
		}
		return undefined;
	}

	public getPlayerRoom(playerId: number) {
		for (const [roomId, room] of this.rooms) {
			const isPlayerRoom = room
				.getRoomPlayers()
				.findIndex((player) => player.id === playerId);
			if (isPlayerRoom !== -1) {
				return roomId;
			}
		}
		return undefined;
	}

	public initGameRoom(roomId: number) {
		const room = this.getRoomById(roomId);
		if (!room) {
			return { type: "error", message: "Room does not exist" };
		}
		return room.getGameData(roomId);
	}

	public isGameEnded(roomId: number) {
		const room = this.getRoomById(roomId);
		if (!room) return { type: "error", message: "Room does not exist" };
		return room.isGameEnded();
	}

	public waitForAllPLayerToJoin(
		roomId: number,
		socketsInRoom: RemoteSocket<
			DecorateAcknowledgementsWithMultipleResponses<DefaultEventsMap>,
			any
		>[],
	) {
		const room = this.getRoomById(roomId);
		if (!room) return { type: "error", message: "Room does not exist" };
		const expectedPlayerIds = room.getRoomPlayers().map((p) => p.id);
		return room.waitForAllPLayerToJoin(socketsInRoom, expectedPlayerIds);
	}

	public getGameStatus(roomId: number, clientId: number) {
		const room = this.getRoomById(roomId);
		if (!room) return { type: "error", message: "Room does not exist" };
		const game_status = room.getGameData(clientId).status;
		return game_status;
	}

	public handleGameStart(roomId: number, clientId: number) {
		const room = this.getRoomById(roomId);
		if (!room) return { type: "error", message: "Room does not exist" };
		// const game_status = room.getGameData(clientId).status;
		const game_status = this.getGameStatus(roomId, clientId);
		//////console.log("game_status in handleGameStart:", game_status);
		if (game_status === "waiting") {
			room.loadGameAssets();
			room.setGameStatus("ongoing");
			return { game_status: "started" };
		}
		return { game_status: game_status };
	}

	public getPlayerStatusAfterReconnection(roomId: number, clientId: number) {
		const room = this.getRoomById(roomId);
		if (!room) return { type: "error", message: "Room does not exist" };
		const player_status = room.getPlayerStatus(clientId);
		//////console.log("current player_status:", player_status);
		const playerStatusEventMap: Record<string, string> = {
			thinking: "", // no event, do nothing
			select_card_to_give: "game:select_card_to_give",
			waiting_for_favor_card: "game:wait_for_favor_card",
			select_player: "game:select_player",
			name_card: "game:name_card",
			defuse_exploding_kitten: "game:draw_exploding_kitten",
			waiting_for_play_or_not_nope_button:
				"game:waiting_for_play_or_not_nope_button",
			waiting_for_player_response: "", // state is in game:update
		};

		if (player_status === "select_player") {
			const otherPlayers = room.getOtherPlayersInTheRoom(clientId);
			const activeCardData = room.getActiveCardData();
			const payload = { players: otherPlayers, action: "favor" };
			if (
				activeCardData.selected_card_name === "two_of_a_kind" ||
				activeCardData.selected_card_name === "three_of_a_kind"
			)
				payload.action = activeCardData.selected_card_name;
			return {
				status: playerStatusEventMap.select_player,
				payload: payload,
			};
		} else if (player_status === "name_card") {
			const validCardNames = room.getValidCardNames();
			const payload = { cards: validCardNames };
			return { status: player_status, payload: payload };
		} else if (player_status === "defuse_exploding_kitten") {
			const ekCard = room.getPendingExplodingKittenCard(clientId);
			if (ekCard) {
				const payload = { card: ekCard };
				return {
					status: playerStatusEventMap[player_status],
					payload: payload,
				};
			}
		}
		// map the player status to the ws event
		return { status: playerStatusEventMap[player_status], payload: {} };
	}

	public getRoomContext(userId: User["id"]) {
		// const roomId = this.gameService.getPlayerRoom(parseInt(user.id));
		const roomId = this.getPlayerRoom(userId);
		if (roomId == null) return null;
		const room = this.getRoomById(roomId);
		if (room == null) return null;
		return { roomId, room };
	}
}
