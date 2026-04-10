import {
  OnGatewayConnection,
  OnGatewayDisconnect,
  OnGatewayInit,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { AuthService } from 'src/auth/auth.service';
import { TeamService } from './services/team.service';
import { InviteService } from './services/invite.service';
import { MatchmakingQueueService } from './services/matchmaking-queue.service';
import { TeamDto } from './dto/team.dto';
import { UnauthorizedException, Inject, forwardRef, UseGuards } from '@nestjs/common';
import { UserDto } from 'src/users/dto/user.dto';
import { UsersSessionService } from 'src/users/users-session.service';
import { WsJwtAuthGuard, registerWsAuthMiddleware } from 'src/auth/guards/ws-jwt-auth.guard';

@UseGuards(WsJwtAuthGuard)
@WebSocketGateway({ namespace: 'matchmaking', cors: { origin: '*' } })
export class MatchmakingGateway
  implements OnGatewayConnection, OnGatewayDisconnect, OnGatewayInit
{
  // inject socket.io server
  @WebSocketServer() server!: Server;

  constructor(
    private readonly authService: AuthService,
    private readonly usersStatusService: UsersSessionService,
    @Inject(forwardRef(() => TeamService))
    private readonly teamService: TeamService,
    @Inject(forwardRef(() => InviteService))
    private readonly inviteService: InviteService,
    @Inject(forwardRef(() => MatchmakingQueueService))
    private readonly matchmakingQueueService: MatchmakingQueueService,
		// private wsAuthMiddleware: WsGuardGuard,
  ) {}

  async handleConnection(client: Socket) {
    // client.data.user is set by the Socket.IO auth middleware
    if (!client.data.user) return;
    await this.usersStatusService.handleUserConnect(client);
  }

  async handleDisconnect(client: Socket) {
    if (client.data.user == null) {
      return;
    }
    await this.usersStatusService.handleUserDisconnect(client);
    const userId = client.data.user.id;
    let team = await this.teamService.getUserTeam(userId);
    if (!team) {
      return;
    }
    await this.inviteService.leaveTeam(userId, team.id);
    const room = [...client.rooms].filter((r) => r.startsWith('team-'));
    if (room && room.length > 0) {
      client.leave(room[0]);
    }
    // remove the team from the queue when the team is closed
    team = await this.teamService.getUserTeam(userId);
    if (team?.players.length === 0)
    {
      this.teamService.removeTeam(team.id);
    }

  }

  async afterInit(server: Server) {

    registerWsAuthMiddleware(server, this.authService);
  }

  async handleJoinTeam(client: Socket) {
    // get the current team of the user
    const current_team = await this.teamService.getUserTeam(
      client.data.user.id,
    );
    if (!current_team || current_team.id == null) {
      client.emit('matchmaking:error', { message: 'you are not in any team' });
      client.disconnect();
      return;
    }
    client.join(`team-${current_team.id}`);
  }

  async handleTeamChange(team: TeamDto) {
    const accepted_players = team.players.filter((p) => p.status !== "pending");
    const team_with_accepted_only = {...team, players: accepted_players}
    this.server.to(`team-${team.id}`).emit('matchmaking:get-team', team_with_accepted_only);
  }

  async handleInviteUser(inviter: UserDto, invited: UserDto, team: TeamDto) {
    // const message = `${inviter.firstName} send you an invite to play ${team.config.game_type}`;

    const user_session = this.usersStatusService.getUserSession(invited.id);
    if (!user_session) {
      throw new UnauthorizedException('User is not online');
    }
    user_session.sockets.forEach((socketId) => {
      this.server.to(socketId).emit('matchmaking:invite', {
        teamId: team.id,
        inviter: inviter,
        config: team.config,
      });
    });
  }

  // @SubscribeMessage('matchmaking:change-config')
  // async handleChangeTeamConfig(
  //   client: Socket,
  //   payload: { teamId: number; config: TeamDto['config'] },
  // ) {

  //   console.log('client:', client.data);
  //   const team = this.teamService.updateTeamConfig(
  //     client.data.user.id,
  //     payload.teamId,
  //     payload.config,
  //   );
  //   this.handleTeamChange(team);
  // }

  @SubscribeMessage('matchmaking:join-team')
  async handleJoinTeamChannel(client: Socket)
  {
    const user = client.data.user;
    const team = await this.teamService.getUserTeam(user.id);
    if (!team)
    {
      client.emit('matchmaking:error', { message: 'you are not in any team' });
      client.disconnect();
      return;
    }
    client.join(`team-${team.id}`);
    // 1. Notify existing room members
    client.to(`team-${team.id}`).emit('matchmaking:get-team', team);
    client.emit('matchmaking:get-team', team);
    // ////////console.log('matchmaking:get-team:', team);
  }

  @SubscribeMessage('matchmaking:handle-matchmaking')
  async handleMatchMaking(client: Socket) {
    // try
    // {
      const user = client.data.user;
      const team = await this.teamService.getUserTeam(user.id);
      if (!team)
      {
        client.emit('matchmaking:error', { message: 'you are not in any team' });
        client.disconnect();
        return;
      }
      
      const res = await this.matchmakingQueueService.matchMaking(user.id);
      // first game
      if (res && res.team1 && res.team2)
      {
        let teams = [...res.team1.players, ...res.team2.players];
        teams.forEach((p)=>{
          const sockets = this.usersStatusService.getUserSession(p.id);
          sockets?.sockets.forEach((s:string) =>{
            this.server.to(s).emit('matchmaking:match-found', {
            opponentTeam: res.team2,
            roomId: res.roomId,
          });
          })
        })
      }
      // second game
      else if (res && res.team1)
      {
        res?.team1.players.forEach((p)=>{
          const sockets = this.usersStatusService.getUserSession(p.id);
          sockets?.sockets.forEach((s:string) =>{
            this.server.to(s).emit('matchmaking:match-found', {
            roomId: res.roomId,
          });
          })
        })
      }
      else if (!res)
      {
        this.handleTeamChange(team);
      }

  }

  @SubscribeMessage('matchmaking:cancel-matchmaking')
  async handleCancelMatchMaking(client: Socket) {
    // try
    {
      const user = client.data.user;
      const team = await this.teamService.getUserTeam(user.id);
      if (!team)
      {
        client.emit('matchmaking:error', { message: 'you are not in any team' });
        client.disconnect();
        return;
      }
      await this.matchmakingQueueService.CancelMatchMaking(user.id);
      this.handleTeamChange(team);
      return ;
    }
    
  }

  @SubscribeMessage('matchmaking:ready')
  async handleReadyForMatch(client: Socket) {
    const user = client.data.user;
    const team = await this.teamService.getUserTeam(user.id);
    if (!team)
      return;
    this.teamService.setPlayerStatus(user.id, team.id, 'ready');
  }

  @SubscribeMessage('matchmaking:unready')
  async handleUnreadyForMatch(client: Socket) {
    const user = client.data.user;
    const team = await this.teamService.getUserTeam(user.id);
    if (!team)
      return;
    this.teamService.setPlayerStatus(user.id, team.id, 'unready');
  }

  @SubscribeMessage('joinRoom')
  async onJoinRoom(client: Socket, room: string) {
    client.join(room);
  }

  /**
   * Handles cleanup of teams after a matchmaking game ends.
   * Called via WebSocket event from GameService when match completes.
   */
  @SubscribeMessage('match_teams_cleanup')
  async handleMatchTeamsCleanup(
    client: Socket,
    payload: { teamAId?: number; teamBId?: number },
  ) {
    if (payload.teamAId) {
      try {
        this.teamService.removeTeam(payload.teamAId);
      } catch (error) {
        console.error(`Failed to remove team A (${payload.teamAId}):`, error);
      }
    }
    if (payload.teamBId) {
      try {
        this.teamService.removeTeam(payload.teamBId);
      } catch (error) {
        console.error(`Failed to remove team B (${payload.teamBId}):`, error);
      }
    }
  }
}
