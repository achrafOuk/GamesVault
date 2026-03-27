import { ExplodingkittensroomsService} from './explodingkittensrooms.service';
import { MakeMove } from './interfaces/game';
import { DecorateAcknowledgementsWithMultipleResponses, DefaultEventsMap } from 'node_modules/socket.io/dist/typed-events';
import { RemoteSocket } from 'socket.io';

export interface User
{
  id: number;
  name: string;
}

export type CreateExplodingKittensRoomOptions = {
  turnTimeLimitMs?: number;
};

// handle the actions of each game, 
// @Injectable()
export class ExplodingkittensService {
    private rooms: Map<number, ExplodingkittensroomsService> = new Map();
    private roomCounter: number = 0;

    public createRoom(players:User[], options?: CreateExplodingKittensRoomOptions)
    {
        const roomId = this.roomCounter++;
        const envMs = process.env.EXPLODING_KITTENS_TURN_MS;
        const parsedEnv = envMs != null && envMs !== '' ? Number.parseInt(envMs, 10) : Number.NaN;
        const turnTimeLimitMs =
            options?.turnTimeLimitMs ??
            (Number.isFinite(parsedEnv) ? parsedEnv : undefined);
        const new_room = new ExplodingkittensroomsService(roomId, players, { turnTimeLimitMs });
        this.rooms.set(roomId, new_room);
        return roomId;
    }

    public getRoom(roomId: number){
        const room = this.rooms.get(roomId);
        if (!room) throw new Error('Room not found');
        return room;
    }

    public closeRoom(roomId: number)
    {
        // TODO: store the result here
        this.rooms.delete(roomId);
    }

    public getRoomById(roomId: number)
    {
        return this.rooms.get(roomId);;
    }

    public getPlayerRoom(playerId: number)
    {
        for (const [roomId, room] of this.rooms)
        {
            // ////console.log('players:', room.getRoomPlayers())
            const isPlayerRoom = room.getRoomPlayers().findIndex((player) => player.id === playerId);
            if (isPlayerRoom !== -1)
            {
                return roomId;
            }
        }
        return undefined
    }

    public handleUserInput( roomId: number, move: MakeMove, playerId: number,) {
        // todo: impliment this
        const room =  this.getRoomById(roomId);
        if (!room)
        {
            return { type: 'error', message: 'Room does not exist' };
        }
        if (!room.isPlayerInRoom(playerId))
        {
            return { type: 'error', message: 'Player not in room' };
        }
    }

    public initGameRoom(roomId: number,)
    {
        const room =  this.getRoomById(roomId);
        if (!room)
        {
            return { type: 'error', message: 'Room does not exist' };
        }
        return room.getGameData(roomId);
    }

    public isGameEnded(roomId: number)
    {
        const room =  this.getRoomById(roomId);
        if (!room)
            return { type: 'error', message: 'Room does not exist' };
        return room.isGameEnded();
    }
    public waitForAllPLayerToJoin(
        roomId: number,
        socketsInRoom:  RemoteSocket<DecorateAcknowledgementsWithMultipleResponses<DefaultEventsMap>, any>[], 
    )
    {
        const room =  this.getRoomById(roomId);
        if (!room)
            return { type: 'error', message: 'Room does not exist' };
        const expectedPlayerIds = room.getRoomPlayers().map((p) => p.id);
        return room.waitForAllPLayerToJoin(socketsInRoom, expectedPlayerIds);
    }

    public handleGameStart(roomId: number, clientId: number)
    {
        const room =  this.getRoomById(roomId);
        if (!room)
            return { type: 'error', message: 'Room does not exist' };
        const game_status = room.getGameData(clientId).status;
        ////console.log("game_status in handleGameStart:", game_status);
        if (game_status === 'waiting') 
        {
            room.loadGameAssets();
            room.setGameStatus('ongoing');
            return {game_status: 'started'};
        }
        return {game_status: game_status};
    }

    public getPlayerStatusAfterReconnection(roomId: number, clientId: number)
    {
        const room =  this.getRoomById(roomId);
        if (!room)
            return { type: 'error', message: 'Room does not exist' };
        const player_status = room.getPlayerStatus(clientId);
        ////console.log("current player_status:", player_status);
        const playerStatusEventMap: Record<string, string> = {
            thinking: '', // no event, do nothing
            select_card_to_give: 'game:select_card_to_give',
            waiting_for_favor_card: 'game:wait_for_favor_card',
            select_player: 'game:select_player',
            name_card: 'game:name_card',
            defuse_exploding_kitten: 'game:draw_exploding_kitten',
            waiting_for_play_or_not_nope_button: 'game:waiting_for_play_or_not_nope_button',
            waiting_for_player_response: '', // state is in game:update
        };
        
        if (player_status === "select_player")
        {
            const otherPlayers = room.getOtherPlayersInTheRoom(clientId);
            const activeCardData = room.getActiveCardData();
            const payload = {players:otherPlayers, action: 'favor'};
            if (activeCardData.selected_card_name === 'two_of_a_kind' || activeCardData.selected_card_name === 'three_of_a_kind')
            payload.action = activeCardData.selected_card_name;
            return {'status': playerStatusEventMap['select_player'], 'payload': payload};
        }
        else if (player_status === 'name_card') 
        {
            const validCardNames = room.getValidCardNames();
            const payload = { cards: validCardNames };
            return {'status': player_status, 'payload': payload};
        }
        else if (player_status === 'defuse_exploding_kitten') {
            const ekCard = room.getPendingExplodingKittenCard(clientId);
            if (ekCard) 
            {
                const payload = { card: ekCard };
                return {'status': playerStatusEventMap[player_status], 'payload': payload};
            }
        }
        // map the player status to the ws event
        return {'status': playerStatusEventMap[player_status], payload: {}};
    }


}
