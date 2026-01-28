import {
  OnGatewayConnection,
  OnGatewayDisconnect,
  OnGatewayInit,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import {Server, Socket} from 'socket.io';
import {AuthService} from 'src/auth/auth.service';
import {MatchMakingService} from './match-making.service';
import {TeamDto} from './dto/team.dto';
import {forwardRef, Inject, UnauthorizedException} from '@nestjs/common';
import {UserDto} from 'src/users/dto/user.dto';
import {UsersSessionService} from 'src/users/users-session.service';

@WebSocketGateway({ namespace: 'matchmaking', cors: { origin: '*' } })
export class MatchmakingGateway
  implements OnGatewayConnection, OnGatewayDisconnect, OnGatewayInit
{
  // inject socket.io server
  @WebSocketServer()
  server: Server;

  constructor(
    private readonly authService: AuthService,
    private readonly usersStatusService: UsersSessionService,
    @Inject(forwardRef(() => MatchMakingService))
    private readonly matchMakingService: MatchMakingService,
  ) {}

  async handleConnection(client: Socket) {
    const cookie = client.handshake.headers.cookie;
    const token = cookie
      ?.split('; ')
      .find((c) => c.startsWith('access_token='))
      ?.split('=')[1];
    if (!token) {
      client.emit('matchmaking:error', { message: 'Unauthorized' });
      return;
    }
    try {
      const user = await this.authService.verifyToken(token);
      client.data.user = user;
      await this.usersStatusService.handleUserConnect(client);
    } catch (e: any) {
      console.log('e', e);
      client.emit('matchmaking:error', { message: 'Unauthorized' });
      client.disconnect();
    }
  }

  async handleDisconnect(client: Socket) {
    // TODO: remove the user from currents team
    if (client.data.user == null) {
      return;
    }
    await this.usersStatusService.handleUserDisconnect(client);
    const userId = client.data.user.id;
    const team = await this.matchMakingService.getUserTeam(userId);
    if (!team) {
      client.emit('matchmaking:error', { message: 'Unauthorized' });
      return;
    }
    await this.matchMakingService.leaveTeam(userId, team.id);
    const room = [...client.rooms].filter((r) => r.startsWith('team-'));
    if (room && room.length > 0) {
      client.leave(room[0]);
    }
  }

  async afterInit(server: Socket) {}

  async handleJoinTeam(client: Socket) {
    // get the current team of the user
    const current_team = await this.matchMakingService.getUserTeam(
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
    this.server.to(`team-${team.id}`).emit('matchmaking:get-team', team);
  }

  async handleInviteUser(inviter: UserDto, invited: UserDto, team: TeamDto) {
    const message = `${inviter.firstName} send you an invite to play ${team.config.game_type}`;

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

  @SubscribeMessage('matchmaking:change-config')
  async handleChangeTeamConfig(
    client: Socket,
    payload: { teamId: number; config: TeamDto['config'] },
  ) {
    const team = this.matchMakingService.updateTeamConfig(
      client.data.user.id,
      payload.teamId,
      payload.config,
    );
    this.handleTeamChange(team);
  }

  @SubscribeMessage('matchmaking:handle-matchmaking')
  async handleMatchMaking(client: any) {
    this.matchMakingService.matchMaking();
  }

  @SubscribeMessage('matchmaking:cancel-matchmaking')
  async handleCancelMatchMaking(client: Socket, teamId: number) {
    this.server.to(`team-${teamId}`).emit('matchmaking:cancel-matchmaking');
  }
}
