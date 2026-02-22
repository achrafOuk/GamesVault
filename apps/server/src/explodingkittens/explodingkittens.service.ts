import { Injectable } from '@nestjs/common';
import { ExplodingkittensroomsService} from './explodingkittensrooms.service';
import { MakeMove } from './interfaces/game';

export interface User
{
  id: number;
  name: string;
}

// handle the actions of each game, 
// @Injectable()
export class ExplodingkittensService {
    private rooms: Map<number, ExplodingkittensroomsService> = new Map();

    public createRoom(players:User[])
    {
        const roomId = this.rooms.size + 1;
        console.log('players:', players);
        const new_room = new ExplodingkittensroomsService(roomId, players);
        this.rooms.set(roomId, new_room);
        console.log('create room:', roomId)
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
        return this.rooms[roomId];
    }

    public getPlayerRoom(playerId: number)
    {
        for (const [roomId, room] of this.rooms)
        {
            console.log('players:', room.getRoomPlayers())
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
            return 'the room does not exists';
        }
        if (!room.isPlayerInRoom(playerId))
        {
            return 'the room does not exists';
        }
    }

    public initGameRoom(roomId: number,)
    {
        const room =  this.getRoomById(roomId);
        if (!room)
        {
            return 'the room does not exists';
        }
        return room.getGameData(roomId);
    }
}
