import {
  ConnectedSocket,
  MessageBody,
  OnGatewayConnection,
  OnGatewayDisconnect,
  OnGatewayInit,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';

import { Server, Socket } from 'socket.io';
import { ExplodingkittensService } from './explodingkittens.service';
import { WsGuardGuard } from 'src/auth/guards/ws-guard.guard';
import type { MakeMove, Player } from './interfaces/game';
import { UsersSessionService } from 'src/users/users-session.service';
// import * as game from './interfaces/game';

@WebSocketGateway({
  namespace: 'explotion-kittens',
  cors: {
    origin: 'http://localhost:3001',
    methods: ['GET', 'POST'],
    credentials: true,
  },
})
export class ExplodingkittendsGateway implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect
{

  @WebSocketServer() server!: Server;
  constructor( private gameService:ExplodingkittensService ,
    private wsAuthMiddleware: WsGuardGuard, 
    private userSessionService: UsersSessionService,
  ) { }
  afterInit(server: any) {
    server.use(this.wsAuthMiddleware.create())
  }

  async handleConnection(client: Socket) {
    // client.data.user is set by the Socket.IO auth middleware
    const user = client.data.user;
    if (!user) 
    {
      return;
    }
    //console.log("create room for user:", user.id);
    // TODO: Need to FIX that the id of the room is not the the one exists in the url in frontend
    const roomId = this.gameService.getPlayerRoom(parseInt(user.id));
    // console.log("room in ek:", roomId);
    if (roomId === undefined)
    {
      client.emit("game:error", {error: "room does not exists"})
      client.disconnect();
      return;
    }
    await this.userSessionService.handleUserConnect(client);
    const room = this.gameService.getRoom(roomId);
    const gameData = room.getGameData(client.data.user.id);
    client.join(`roomId-${roomId}`);
    client.emit('game:init', gameData);

    // Check if all expected players have joined the room
    const expectedPlayerIds = room.getRoomPlayers().map((p) => p.id);
    const socketsInRoom = await this.server.in(`roomId-${roomId}`).fetchSockets();
    const connectedUserIds = new Set(
      socketsInRoom
        .map((s) => {
          const d = (s as unknown as { data?: { user?: { id: unknown } } }).data;
          const id = d?.user?.id;
          return typeof id === 'number' ? id : Number(id);
        })
        .filter((id) => !Number.isNaN(id)),
    );
    const allJoined = expectedPlayerIds.length > 0 && expectedPlayerIds.every((id) => connectedUserIds.has(id));

    if (allJoined && room.getGameData(client.data.user.id).status === 'waiting') {
      room.loadGameAssets();
      this.server.to(`roomId-${roomId}`).emit('game:game_ready');
      const players = room.getPlayers();
      players.forEach((player) => {
        const playerData = room.getGameData(player.id);
        const sockets = this.userSessionService.getUserSession(player.id)?.sockets;
        sockets?.forEach((socketId: string) => {
          this.server.to(socketId).emit('game:update', playerData);
        });
      });
      room.setGameStatus('ongoing');
      
      const interval = setInterval(() => {
        const playersTimeLimit = room.getPlayersTimeLimit();
        if (playersTimeLimit === null) {
           clearInterval(interval);
          return;
        }
        this.server.to(`roomId-${roomId}`).emit('game:countdown_update', playersTimeLimit);
      }, 1000);
    }
    
  }

  async handleDisconnect(client: Socket) {
    // todo: need to add timecout and disconect the player if he doesn't reconnect within some seconds
     if (client.data.user == null) {
      return;
    }
    await this.userSessionService.handleUserDisconnect(client);
    const userId = client.data.user.id;
    
    const roomId = this.gameService.getPlayerRoom(parseInt(client.data.user.id));
    const room = [...client.rooms].filter((r) => r.startsWith(`roomId-${roomId}`));
    if (room && room.length > 0) {
      client.leave(room[0]);
    }
  }
  

  // event that handle the player select player for (favor, 2 of a kind, 3 of a kind)
  @SubscribeMessage('game:select_player')
  handleSelectPlayer(client: Socket, selectedPlayerId: Player['id'])
  {
      const user = client.data.user;
      if (!user) 
      {
        return;
      }
      console.log("ask for favor card");
      const roomId = this.gameService.getPlayerRoom(parseInt(user.id));
      if (roomId === undefined)
      {
        client.emit("game:error", {error: "room does not exists"})
        client.disconnect();
        return;
      }
      const gameData = this.gameService.getRoom(roomId).selectPlayer(user.id, selectedPlayerId );
      if (typeof gameData === "object" && "error" in gameData)
      {
        return client.emit("game:error", { error: gameData.error });
      }
      const room = this.gameService.getRoom(roomId);
      if (typeof gameData === "object" && "action" in gameData && gameData.action === "resolved_two_of_a_kind")
      {
        const players = room.getPlayers();
        players.forEach((player) => {
          const playerData = room.getGameData(player.id);
          const sockets = this.userSessionService.getUserSession(player.id)?.sockets;
          sockets?.forEach((socketId: string) => {
            this.server.to(socketId).emit("game:update", playerData);
          });
        });
        return;
      }
      const activeCardData = room.getActiveCardData();
      if (activeCardData.selected_card_name === "favor")
      {
        const requesterPlayer = room.getRoomPlayers().find((p) => p.id === user.id)!;
          const sockets = this.userSessionService.getUserSession(selectedPlayerId)?.sockets;
          sockets?.forEach((socketId:string) => {
            this.server.to(socketId).emit("game:select_give_card", {requesterPlayer: requesterPlayer.name});
          });
          const requesetSockets = this.userSessionService.getUserSession(requesterPlayer.id)?.sockets;
          requesetSockets?.forEach((socketId:string) => {
            this.server.to(socketId).emit("game:wait_for_favor_card");
          });
      }
  }

  @SubscribeMessage('game:play')
  // TODO: handle input validation
  handleUserInput(client: Socket, move: MakeMove)
  {
    const user = client.data.user;
    if (!user)
    {
      return;
    }

    const roomId = this.gameService.getPlayerRoom(parseInt(user.id));
    if (roomId === undefined)
    {
      client.emit("game:error", {error: "room does not exists"})
      client.disconnect();
      return;
    }
    const room = this.gameService.getRoom(roomId);
    const players = room.getPlayers();

    if (move.action === 'defuse' || move.action === 'ek_explode') {
      const gameData = room.hanlePlayerMovement(move, user.id);
      if (typeof gameData === "object" && "error" in gameData) {
        return client.emit("game:error", { error: gameData.error });
      }
      if (gameData === true) {
        players.forEach((player) => {
          const playerData = room.getGameData(player.id);
          const sockets = this.userSessionService.getUserSession(player.id)?.sockets;
          sockets?.forEach((socketId: string) => {
            this.server.to(socketId).emit("game:update", playerData);
          });
        });
      }
      return;
    }

    const gameData = room.hanlePlayerMovement(move, user.id);
    if (typeof gameData === "object" && "error" in gameData)
    {
      if (move.action === "select_card_to_give")
      {
        return client.emit("game:favor_card_error", { message: gameData.error });
      }
      return client.emit("game:error", { error: gameData.error });
    }
    if (typeof gameData === "object" && "action" in gameData && gameData.action === "resolved_favor_card")
    {
      console.log("resolved favor card in gateway");
      const requestData = room.getActiveCardData();
      const requesterPlayer = requestData.selector_player_id!;
      const sockets = this.userSessionService.getUserSession(requesterPlayer)?.sockets;
        sockets?.forEach((socketId:string) => {
          this.server.to(socketId).emit("game:resolved_favor_card");
        });
    }
    if (move.action === "end_turn" && typeof gameData === "object" && gameData.action === "draw_exploding_kitten" && 'card' in gameData)
    {
      client.emit("game:draw_exploding_kitten", { card: gameData.card });
      // return;
    }
    
    if (move.action === "play_card" && typeof gameData === "object" && gameData.action === "favor")
    {
      const otherPlayers = room.getOtherPlayersInTheRoom(user.id);
      client.emit("game:select_player", {players:otherPlayers, action: gameData.action});
    }
    if (move.action === "play_card" && typeof gameData === "object" && gameData.action === "two_of_a_kind")
    {
      const otherPlayers = room.getOtherPlayersInTheRoom(user.id);
      client.emit("game:select_player", {players: otherPlayers, action: gameData.action});
    }
    if (move.action === "play_card" && typeof gameData === "object" && gameData.action === "see_future" && "cards" in gameData)
    {
      // display 3 cards to the player
      client.emit("game:see_future", gameData.cards);
    }
    // todo : check why his does not work
    console.log("game ended", room.getAlivePlayersCount());
    if (room.isGameEnded())
    {
      console.log("game ended", room.isGameEnded());
      players.forEach((player) => {
        const gameResult = room.getGameOrder();
        const sockets = this.userSessionService.getUserSession(player.id)?.sockets;
        sockets?.forEach((socketId:string) => {
          this.server.to(socketId).emit("game:game_result", gameResult);
        });
      });
      // close and disconnect all sockets in the room
      this.gameService.closeRoom(roomId);
      this.server.to(roomId.toString()).emit('roomClosed');
      this.server.in(roomId.toString()).disconnectSockets(true);
      return ;
    }

    // update the game data for all players
    players.forEach((player) => {
        const playerData = room.getGameData(player.id);
        const sockets = this.userSessionService.getUserSession(player.id)?.sockets;
        sockets?.forEach((socketId:string) => {
          this.server.to(socketId).emit("game:update", playerData);
        });
    });

  }
  
}
