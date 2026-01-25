import {  OnGatewayConnection, OnGatewayDisconnect, OnGatewayInit, SubscribeMessage, WebSocketGateway, WebSocketServer } from '@nestjs/websockets';
import { Server, Socket } from "socket.io";
import { AuthService } from 'src/auth/auth.service';
import { MatchMakingService } from './match-making.service';
import { TeamDto } from './dto/team.dto';
import { forwardRef, Inject, } from "@nestjs/common";
import { UserDto } from 'src/users/dto/user.dto';
import { UsersStatusService } from 'src/users/users-status.service';

@WebSocketGateway({namespace: 'matchmaking', cors:{ origin: '*' }})
export class MatchmakingGateway  implements OnGatewayConnection, OnGatewayDisconnect, OnGatewayInit{
  // inject socket.io server
  @WebSocketServer()
   server: Server;

  constructor (
    private readonly authService: AuthService,
    private readonly usersStatusService: UsersStatusService,
    @Inject(forwardRef(() => MatchMakingService)) 
    private readonly matchMakingService: MatchMakingService,

  ) { }

  async handleConnection(server: Socket) {
      const cookie = server.handshake.headers.cookie;
      const token = cookie
        ?.split('; ')
        .find(c => c.startsWith('access_token='))
        ?.split('=')[1];
      if (!token) {
        server.emit('matchmaking:error', { message: 'Unauthorized' });
        return;
      }
      try
      {
        // this will throw if token if the token is invalid or the user does not exist
        const user = await this.authService.verifyToken(token);
        // set this data so it will be accessible in other handlers
        server.data.user = user;
      }
      catch (e: unknown)
      {
        server.emit('matchmaking:error', { message: 'Unauthorized' });
        server.disconnect();
      }
   }

  async handleDisconnect(client: Socket) 
  {
    // TODO: remove the user from currents team
    const userId = client.data.user.id;
    const team = await this.matchMakingService.getTeam(userId);
    if (!team)
    {
      client.emit('matchmaking:error', { message: 'Unauthorized' });
      return ;
    }
    this.matchMakingService.leaveTeam(userId, team.id);
    const room = [...client.rooms].filter(r=>  r.startsWith('team-'));
    if (room && room.length > 0)
    {
      client.leave(room[0]);
    }
  }

  async afterInit(server: Socket) {
  }

  @SubscribeMessage('matchmaking:join-team')
  async handleJoinTeam(client: Socket, payload: {teamId:number})
  {
    // get the current team of the user
    const current_team = this.matchMakingService.getTeam(client.data.user.id);
    if (!current_team)
    {
      client.emit('matchmaking:error', { message: 'you are not in any team' });
      client.disconnect();
    }
    client.join(`team-${payload.teamId}`);
  }

  async handleTeamChange(team: TeamDto) 
  {
    this.server.to(`team-${team.id}`).emit('matchmaking:get-team', team);
  }

  async handleInviteUser(inviter:UserDto, invited:UserDto, team: TeamDto)
  {
    const message = `${inviter.firstName} send you an invite to play  to play ${team.config.game_type}`
    this.usersStatusService.getUserSockets(invited.id)?.forEach((socketId: Socket['id']) => {
      this.server.to(socketId).emit('matchmaking:invite', {message: message});
    });
  }

  @SubscribeMessage('matchmaking:handle-matchmaking')
  async handleMatchMaking(client: any)
  {
    this.matchMakingService.matchMaking();
  }
}
