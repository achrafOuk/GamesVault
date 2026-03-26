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
import type { ExplodingkittensroomsService } from './explodingkittensrooms.service';
import { WsGuardGuard } from 'src/auth/guards/ws-guard.guard';
import type { MakeMove, Player } from '@ft_transcendence/shared';
import { UsersSessionService } from 'src/users/users-session.service';
import { DecorateAcknowledgementsWithMultipleResponses, DefaultEventsMap } from 'node_modules/socket.io/dist/typed-events';


// TODO: prevent the player to select player with 0 cards with favor, 2 of a kind, 3 of a kind
// todo: handle disconnect and reconnection and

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
  constructor( 
    private gameService:ExplodingkittensService ,
    private wsAuthMiddleware: WsGuardGuard, 
    private userSessionService: UsersSessionService,
  ) { }

  afterInit(server: any) {
    server.use(this.wsAuthMiddleware.create())
  }

  
  async handleTimeLimit(client: Socket, roomId: number)
  {
      const room = this.gameService.getRoom(roomId);
      const interval = setInterval(() => {
        const playersTimeLimit = room.getPlayersTimeLimit();
        if (typeof playersTimeLimit === "object" && "isAlive" in playersTimeLimit) {
          clearInterval(interval);
          // set the player as offile and dead and return score if the game is ended
          //console.log('playersTimeLimit in handleTimeLimit:', playersTimeLimit);
          // this.gameService.getRoom(roomId).nextTurn();
          this.broadcastGameStatus(roomId);
          return;
        }
        if (this.gameService.getRoom(roomId).isGameEnded()) 
        {
          this.handleGameEnded(client);
          return;
        }
        this.server.to(`roomId-${roomId}`).emit('game:countdown_update', playersTimeLimit);
      }, 1000);

  }

  handleErrorConnection(client: Socket) 
  {
    const user = client.data.user;
    if (!user) 
    {
      client.emit("game:error", {error: "An external error has occurred"})
      client.disconnect();
      return;
    }
    //////console.log("create room for user:", user.id);
    // TODO: Need to fix that the id of the room is not the the one exists in the url in frontend
    const userId = user.id;
    const roomId = this.gameService.getPlayerRoom(parseInt(userId));
    if (roomId === undefined)
    {
      client.emit("game:error", {error: "room does not exists"})
      client.disconnect();
      return;
    }
    return roomId;
  }

  async handleConnection(client: Socket) {
    // client.data.user is set by the Socket.IO auth middleware
    // handle error connection
    const roomId = this.handleErrorConnection(client);
    if (roomId === undefined)
    {
      return;
    }
    // handle user connection
    const userId = client.data.user.id;
    
    const room = this.gameService.getRoom(roomId);
    await this.userSessionService.handleUserConnect(client);
    const gameData = room.getGameData(userId);
    client.join(`roomId-${roomId}`);
    client.emit('game:init', gameData);

    // Check if all expected players have joined the room
    const socketsInRoom = await this.server.in(`roomId-${roomId}`).fetchSockets();
    const allJoined = await this.gameService.waitForAllPLayerToJoin(roomId, socketsInRoom);
    if (!allJoined)
    {
      return ;
    }
    const game_status = await this.gameService.handleGameStart(roomId, userId);
    if (game_status == null)
    {
      return client.emit("game:error", {error: "game not started"});
    }
    if (game_status.game_status === 'started') 
    {
      this.server.to(`roomId-${roomId}`).emit('game:game_ready');
      // this.broadcastGameStatus(roomId);
      // todo: this need to be moved to the another place
      // this.handleTimeLimit(client, roomId);
    }

    else if (game_status.game_status === 'ongoing') 
    {
      const player_status = await this.gameService.getPlayerStatusAfterReconnection(roomId, client.data.user.id);
      ////console.log("player_status in gateway:", player_status);
      if (player_status!.status! != null)
      {
        this.broadcastGameData(userId, player_status!.status!, player_status!.payload!);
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
    if (roomId === undefined) 
    {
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
      ////console.log("ask for favor card");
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
        ////console.log('player statuses in select:', room.getPlayers().map((p) => p.status));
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
    ////console.log("game ended", room.isGameEnded());
    players.forEach((player) => {
      ////console.log('broadcast game result to player:', player.name);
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

  // public broadcastCardEffectEvent(
  //   client: Socket,
  //   card: string,
  //   userId: string,
  //   room: any,
  //   gameData:any,
  //   roomId: number,
  // )
  // {
  //   if (card === "favor")
  //   {
  //     const otherPlayers = room.getOtherPlayersInTheRoom(userId);
  //     room.setPlayerStatus(userId, 'select_player');
  //     client.emit("game:select_player", {players:otherPlayers, action: card});
  //   }
  //   if ((card === "two_of_a_kind" || card === "three_of_a_kind"))
  //   {
  //     const otherPlayers = room.getOtherPlayersInTheRoom(userId);
  //     room.setPlayerStatus(userId, 'select_player');
  //     client.emit("game:select_player", {players: otherPlayers, action: card});
  //   }
  //   if (gameData.action === "see_future" && "cards" in gameData)
  //   {
  //     // display 3 cards to the player
  //     client.emit("game:see_future", gameData.cards);
  //   }
  //   else if (gameData.action === "waiting_for_play_or_not_nope_button" )
  //   {
  //     if (!gameData || !("playerId" in gameData)) return;
  //     //console.log('waiting_for_play_or_not_nope_button');
  //     this.broadcastWaitingForPlayOrNotNopeButton(roomId);
  //   }
  // }

  handleGameAction(
    gameData:any,
    room:any,
    userId: number,
    client:Socket,
    roomId: number,
  )
  {
    console.log('action:', gameData);
    if (gameData.action === "favor")
    {
      const otherPlayers = room.getOtherPlayersInTheRoom(userId);
      room.setPlayerStatus(userId, 'select_player');
      client.emit("game:select_player", {players:otherPlayers, action: gameData.action});
    }
    if ( (gameData.action === "two_of_a_kind" || gameData.action === "three_of_a_kind"))
    {
      const otherPlayers = room.getOtherPlayersInTheRoom(userId);
      room.setPlayerStatus(userId, 'select_player');
      client.emit("game:select_player", {players: otherPlayers, action: gameData.action});
    }
    if ( gameData.action === "see_future" && "cards" in gameData)
    {
      // display 3 cards to the player
      client.emit("game:see_future", gameData.cards);
    }
    else if ( gameData.action === "waiting_for_play_or_not_nope_button" && "cards" in gameData)
    {
      if (!gameData || !("playerId" in gameData)) return;
      this.broadcastWaitingForPlayOrNotNopeButton(roomId);
    }
  }

  @SubscribeMessage('game:refuse_play_nope')
  refusePlayNope(client: Socket)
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
    const active_card =  room.handleRefuseToPlayNope(user.id);
    console.log('-----------------------------------------------------------')
    // console.log('active card:', room.game.active_card_stack);
    if (active_card != null)
    {

      const current_player = room.getCurrentPlayerWhoIsPLaying();
      // get player who is current playing
      this.handleGameAction(
        active_card,
        room,
        current_player.id,
        client,
        roomId
      );
      
      this.broadcastGameStatus(roomId);
      console.log('-----------------------------------------------------------')
    }
  }


  @SubscribeMessage('game:play_nope')
  playerNope(client: Socket)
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
    //console.log('play nope card in gateway');
    // checks: validate if the stack is not empty and user has nope cards 
    const room = this.gameService.getRoom(roomId);
    const result = room.handlePlayerNope(user.id);
    if (typeof result === "object" && "error" in result)
    {
      return client.emit("game:error", { error: result.error });
    }
    this.processNopeResolution(roomId, result as { action: string });
    this.broadcastWaitingForPlayOrNotNopeButton(roomId);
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

    const gameData = room.hanlePlayerMovement(move, user.id);
    if (move.action === 'defuse' || move.action === 'ek_explode') {
      if (typeof gameData === "object" && "error" in gameData) {
        return client.emit("game:error", { error: gameData.error });
      }
      if (gameData === true) {
        this.broadcastGameStatus(roomId);
      }
      return;
    }

    if (typeof gameData === "object" && "error" in gameData)
    {
      if (move.action === "select_card_to_give")
      {
        return client.emit("game:favor_card_error", { message: gameData.error });
      }
      return client.emit("game:error", { error: gameData.error });
    }
    

    console.log('GAme data:', gameData);
    if (typeof gameData === "object" && "action" in gameData && gameData.action === "resolved_favor_card" && "requesterPlayerId" in gameData)
    {
      const requesterPlayerId = gameData.requesterPlayerId;
      if (requesterPlayerId != null) {
        const sockets = this.userSessionService.getUserSession(requesterPlayerId)?.sockets;
        sockets?.forEach((socketId: string) => {
          this.server.to(socketId).emit("game:resolved_favor_card");
        });
      }
      const playersTimeLimit = room.getPlayers().map((p) => ({
          id: p.id,
          name: p.name,
          time_limit: p.time_limit,
          isAlive: p.isAlive,
      }));
      this.server.to(`roomId-${roomId}`).emit('game:countdown_update', playersTimeLimit);
    }
    if (move.action === "end_turn" && typeof gameData === "object" && gameData.action === "draw_exploding_kitten" && 'card' in gameData)
    {
      client.emit("game:draw_exploding_kitten", { card: gameData.card });
      // return;
    }
    // if (move.action === "play_card" && typeof gameData === "object" )
    // {
      

    // }

    if (move.action === "play_card" && typeof gameData === "object")
    {
    // move:Extract<MakeMove, {action: 'play_card'}>,
    // gameData:any,
    // room:any,
    // userId: number,
    // client:Socket,
    // roomId: number,

      this.handleGameAction(
        gameData,
        room,
        user.id,
        client,
        roomId
      )

    }
    
    // if (move.action === "play_card" && typeof gameData === "object" && gameData.action === "favor")
    // {
    //   const otherPlayers = room.getOtherPlayersInTheRoom(user.id);
    //   room.setPlayerStatus(user.id, 'select_player');
    //   client.emit("game:select_player", {players:otherPlayers, action: gameData.action});
    // }
    // if (move.action === "play_card" && typeof gameData === "object" && (gameData.action === "two_of_a_kind" || gameData.action === "three_of_a_kind"))
    // {
    //   const otherPlayers = room.getOtherPlayersInTheRoom(user.id);
    //   room.setPlayerStatus(user.id, 'select_player');
    //   client.emit("game:select_player", {players: otherPlayers, action: gameData.action});
    // }
    // if (move.action === "play_card" && typeof gameData === "object" && gameData.action === "see_future" && "cards" in gameData)
    // {
    //   // display 3 cards to the player
    //   client.emit("game:see_future", gameData.cards);
    // }
    // else if (move.action === "play_card" && typeof gameData === "object" && gameData.action === "waiting_for_play_or_not_nope_button" && "cards" in gameData)
    // {
    //   if (!gameData || !("playerId" in gameData)) return;
    //   //console.log('waiting_for_play_or_not_nope_button');
    //   this.broadcastWaitingForPlayOrNotNopeButton(roomId);
    // }

    if (room.isGameEnded())
    {
      this.handleGameEnded(client);
      return;
    }
    ;

    this.broadcastGameStatus(roomId);
  }

  private broadcastWaitingForPlayOrNotNopeButton(roomId: number)
  {
      const room = this.gameService.getRoom(roomId);
      const players = room.getPlayers();
        players.forEach((player) => {
          if (room.playerHasNopeCard(player.id))
          {
            this.broadcastGameData(player.id, 'game:waiting_for_play_or_not_nope_button', {});
          }
      });
  }


  private processNopeResolution(roomId: number, result: { action: string })
  {
    const room = this.gameService.getRoom(roomId);
    this.broadcastGameStatus(roomId);
    if (result.action === 'waiting_for_play_or_not_nope_button')
    {
      this.broadcastWaitingForPlayOrNotNopeButton(roomId);
      return;
    }
    if (result.action === 'resolved_nope_card')
    {
      const resolveResult = room.resolveActiveCardStack();
      if (typeof resolveResult === 'object' && 'error' in resolveResult)
      {
        console.log('error in nope resolve:', resolveResult.error);
        return;
      }
      if (resolveResult.action === 'resolved_active_card_stack')
      {
        console.log('resolved card in nope :', resolveResult.effect);
        this.emitResolvedStackCardEffects(room, resolveResult.effect, resolveResult.originPlayerId);
      }
      this.broadcastGameStatus(roomId);
    }
  }


  private emitResolvedStackCardEffects(
    room: ExplodingkittensroomsService,
    effect: unknown,
    originPlayerId: number,
  )
  {
    if (effect == null || typeof effect !== 'object' || !('action' in effect))
    {
      return;
    }
    const e = effect as { action: string; cards?: unknown };
    if (e.action === 'favor')
    {
      const otherPlayers = room.getOtherPlayersInTheRoom(originPlayerId);
      room.setPlayerStatus(originPlayerId, 'select_player');
      this.broadcastGameData(originPlayerId, 'game:select_player', { players: otherPlayers, action: e.action });
    }
    if (e.action === 'two_of_a_kind' || e.action === 'three_of_a_kind')
    {
      const otherPlayers = room.getOtherPlayersInTheRoom(originPlayerId);
      room.setPlayerStatus(originPlayerId, 'select_player');
      this.broadcastGameData(originPlayerId, 'game:select_player', { players: otherPlayers, action: e.action });
    }
    if (e.action === 'see_future' && 'cards' in e && e.cards)
    {
      this.broadcastGameData(originPlayerId, 'game:see_future', e.cards);
    }
  }
  
}
