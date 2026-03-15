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

import { RemoteSocket, Server, Socket } from 'socket.io';
import { ExplodingkittensService } from './explodingkittens.service';
import { WsGuardGuard } from 'src/auth/guards/ws-guard.guard';
import type { MakeMove, Player } from '@ft_transcendence/shared';
import { UsersSessionService } from 'src/users/users-session.service';
import { DecorateAcknowledgementsWithMultipleResponses, DefaultEventsMap } from 'node_modules/socket.io/dist/typed-events';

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

  async waitForAllPLayerToJoin(socketsInRoom:  RemoteSocket<DecorateAcknowledgementsWithMultipleResponses<DefaultEventsMap>, any>[], expectedPlayerIds: number[], id: string)
  {
      const connectedUserIds = new Set(
      socketsInRoom
        .map((s) => {
          const d = (s as unknown as { data?: { user?: { id: unknown } } }).data;
          const id = d?.user?.id;
          return typeof id === 'number' ? id : Number(id);
        })
        .filter((id) => !Number.isNaN(id)),
    );
    return expectedPlayerIds.length > 0 && expectedPlayerIds.every((id) => connectedUserIds.has(id));
  }

  async handleTimeLimit(client: Socket, roomId: number)
  {
      const room = this.gameService.getRoom(roomId);
      const interval = setInterval(() => {
        const playersTimeLimit = room.getPlayersTimeLimit();
        if (typeof playersTimeLimit === "object" && "isAlive" in playersTimeLimit && playersTimeLimit.isAlive === false) {
          clearInterval(interval);
          // set the player as offile and dead and return score if the game is ended
          const deadPlayer = playersTimeLimit.id;
          // this.gameService.getRoom(roomId).setPlayerStatus(deadPlayer, 'offline');
          this.gameService.getRoom(roomId).setPlayerAsDead(deadPlayer);
          console.log ('players:', this.gameService.getRoom(roomId).getPlayers()) 
          if (this.gameService.getRoom(roomId).isGameEnded()) 
          {
            this.handleGameEnded(client);
            return;
          }
          
          this.gameService.getRoom(roomId).nextTurn();
          this.broadcastGameStatus(roomId);
          return;
        }
        this.server.to(`roomId-${roomId}`).emit('game:countdown_update', playersTimeLimit);
      }, 1000);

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
    const allJoined = await this.waitForAllPLayerToJoin(socketsInRoom, expectedPlayerIds, client.data.user.id);
    if (!allJoined)
    {
      return ;
    }
    const game_status = room.getGameData(client.data.user.id).status;
    console.log("current game_status:", game_status);
    if (game_status === 'waiting') {
      room.loadGameAssets();
      this.server.to(`roomId-${roomId}`).emit('game:game_ready');
      const players = room.getPlayers();
      this.broadcastGameStatus(roomId);
      room.setGameStatus('ongoing');
      // start the time limit for current player
      // this.handleTimeLimit(client, roomId);
    }

    else if (game_status === 'ongoing') 
    {
      // get the current player status, if the status is thinking, do nothing, 
      const player_status = room.getPlayerStatus(client.data.user.id);
      console.log("current player_status:", player_status);
      if (player_status === 'thinking') {
        return ;
      }
      else if (player_status === 'select_card_to_give') {
        // client.emit("game:select_card_to_give");
        this.broadcastGameData(client.data.user.id, 'game:select_card_to_give', {});
        // return ;
      }
      else if (player_status === "waiting_for_favor_card")
      {
        this.broadcastGameData(client.data.user.id, 'game:wait_for_favor_card', {});
      }
      else if (player_status === "select_player")
      {
        const otherPlayers = room.getOtherPlayersInTheRoom(user.id);
        const activeCardData = room.getActiveCardData();
        const payload = {players:otherPlayers, action: 'favor'};
        if (activeCardData.selected_card_name === 'two_of_a_kind')
        {
          payload.action = 'two_of_a_kind';
        }
        else if (activeCardData.selected_card_name === 'three_of_a_kind')
        {
          payload.action = 'three_of_a_kind';
        }
        this.broadcastGameData(client.data.user.id, 'game:select_player', payload);
      }
      else if (player_status === 'name_card') {
        const validCardNames = room.getValidCardNames();
        this.broadcastGameData(client.data.user.id, 'game:name_card', { cards: validCardNames });
      }
      else if (player_status === 'defuse_exploding_kitten') {
        const ekCard = room.getPendingExplodingKittenCard(client.data.user.id);
        if (ekCard) {
          return this.broadcastGameData(client.data.user.id, 'game:draw_exploding_kitten', { card: ekCard });
        }
        return;
      }

      this.broadcastGameStatus(roomId);
    }

  }

  // TODO: this can be inside a service
  async handleDisconnectClient(client: Socket, userId: string) {
    // todo: need to add timecout and disconect the player if he doesn't reconnect within some seconds
     if (client.data.user == null) {
      return;
    }
    // handleUserDisconnect is already called at the start of handleDisconnect

    const roomId = this.gameService.getPlayerRoom(parseInt(userId))!;
    const room = [...client.rooms].filter((r) => r.startsWith(`roomId-${roomId}`));
    if (room && room.length > 0) {
      client.leave(room[0]);
    }
    this.gameService.getRoom(roomId).setPlayerStatus(parseInt(userId), 'offline');
  }

  async handleDisconnect(client: Socket) {
    // Always remove socket from session so reconnecting users get messages on their new socket
    await this.userSessionService.handleUserDisconnect(client);

    const userId = client.data.user?.id;
    if (!userId) return;
    const roomId = this.gameService.getPlayerRoom(parseInt(userId));
    if (roomId === undefined) {
      return;
    }
    const room = this.gameService.getRoom(roomId);
    const playerTimeLimit = room.getPlayerTimeLimit(userId);
    if (!playerTimeLimit || playerTimeLimit > 0) {
      return;
    }

    this.handleDisconnectClient(client, client.data.user.id);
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
        return this.broadcastGameStatus(roomId);
      }
      if (typeof gameData === "object" && "action" in gameData && gameData.action === "name_card")
      {
        const validCardNames = room.getValidCardNames();
        this.broadcastGameData(user.id, 'game:name_card', { cards: validCardNames });
        return;
      }
      const activeCardData = room.getActiveCardData();
      if (activeCardData.selected_card_name === "favor")
      {
        room.setFvorPlayerStatus(user.id, selectedPlayerId);
        const requesterPlayer = room.getRoomPlayers().find((p) => p.id === user.id)!;
        
        room.setPlayerStatus(selectedPlayerId, 'select_card_to_give');
        room.setPlayerStatus(requesterPlayer.id, 'waiting_for_favor_card');
        this.broadcastGameData(selectedPlayerId, 'game:select_give_card', {});
        this.broadcastGameData(requesterPlayer.id, 'game:wait_for_favor_card', {});
        this.broadcastGameStatus(roomId);
        console.log('player statuses in select:', room.getPlayers().map((p) => p.status));
      }
  }

  @SubscribeMessage('game:name_card')
  handleNameCard(client: Socket, data: { selected_card_name: string })
  {
    const user = client.data.user;
    if (!user) return;
    const roomId = this.gameService.getPlayerRoom(parseInt(user.id));
    if (roomId === undefined) {
      client.emit("game:error", { error: "room does not exists" });
      client.disconnect();
      return;
    }
    const room = this.gameService.getRoom(roomId);
    const result = room.resolveNameCard(user.id, data.selected_card_name as any);
    if (typeof result === "object" && "error" in result) {
      return client.emit("game:error", { error: result.error });
    }

    if (room.isGameEnded()) {
      this.handleGameEnded(client);
      return;
    }

    this.broadcastGameStatus(roomId);
  }

  handleGameEnded(client: Socket) 
  {
    const roomId = this.gameService.getPlayerRoom(parseInt(client.data.user.id))!;
    const room = this.gameService.getRoom(roomId);
    const players = room.getPlayers();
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

  broadcastGameData(playerId: number, event: string, data: {})
  {
      const sockets = this.userSessionService.getUserSession(playerId)?.sockets;
        sockets?.forEach((socketId:string) => {
           this.server.to(socketId).emit(event, data);
      });
  }

  broadcastGameStatus(roomId: number)
  {
    const room = this.gameService.getRoom(roomId);
    const players = room.getPlayers();
      players.forEach((player) => {
        const playerData = room.getGameData(player.id);
        this.broadcastGameData(player.id, 'game:update', playerData);
    });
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
    // const players = room.getPlayers();

    if (move.action === 'defuse' || move.action === 'ek_explode') {
      const gameData = room.hanlePlayerMovement(move, user.id);
      if (typeof gameData === "object" && "error" in gameData) {
        return client.emit("game:error", { error: gameData.error });
      }
      if (gameData === true) {
        this.broadcastGameStatus(roomId);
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
    if (typeof gameData === "object" && "action" in gameData && gameData.action === "resolved_favor_card" && "requesterPlayerId" in gameData)
    {
      console.log("resolved favor card in gateway");
      const requesterPlayerId = gameData.requesterPlayerId;
      if (requesterPlayerId != null) {
        const sockets = this.userSessionService.getUserSession(requesterPlayerId)?.sockets;
        sockets?.forEach((socketId: string) => {
          this.server.to(socketId).emit("game:resolved_favor_card");
        });
      }
    }
    if (move.action === "end_turn" && typeof gameData === "object" && gameData.action === "draw_exploding_kitten" && 'card' in gameData)
    {
      client.emit("game:draw_exploding_kitten", { card: gameData.card });
      // return;
    }
    
    if (move.action === "play_card" && typeof gameData === "object" && gameData.action === "favor")
    {
      const otherPlayers = room.getOtherPlayersInTheRoom(user.id);
      room.setPlayerStatus(user.id, 'select_player');
      client.emit("game:select_player", {players:otherPlayers, action: gameData.action});
    }
    if (move.action === "play_card" && typeof gameData === "object" && (gameData.action === "two_of_a_kind" || gameData.action === "three_of_a_kind"))
    {
      const otherPlayers = room.getOtherPlayersInTheRoom(user.id);
      room.setPlayerStatus(user.id, 'select_player');
      client.emit("game:select_player", {players: otherPlayers, action: gameData.action});
    }
    if (move.action === "play_card" && typeof gameData === "object" && gameData.action === "see_future" && "cards" in gameData)
    {
      // display 3 cards to the player

      client.emit("game:see_future", gameData.cards);
    }
    if (room.isGameEnded())
    {
      this.handleGameEnded(client);
      return;
    }

    this.broadcastGameStatus(roomId);
  }
  
}
