import { Injectable, NotFoundException } from '@nestjs/common';

interface User {
    id: number;
    name: string;
}

interface Player extends User {
    isLeader: boolean;
    status: 'pending' | 'accepted';
}

interface Team {
    id: number;
    players: Player[];
    config:
        | {
              game_type: 'football';
              size: number;
              time: number;
          }
        | {
              game_type: 'explosion_kittens';
              size: number;
          };
}

@Injectable()
export class MatchMakingService {
    private matchmaking_queue: Team[];
    private teamId: number;

    constructor() {
        this.matchmaking_queue = [];
        this.teamId = 0;
    }
    public getTeam(userId: User['id'])
    {
        const team = this.matchmaking_queue.find((team:Team) =>{
            team.id === userId
        });
        if (!team)
        {
            throw new NotFoundException('user does not have a team');
        }
        return team;
    }

    public createTeam(user: Player, config: Team['config']) {
        const new_team: Team = {
            id: this.teamId++,
            players: [
                {
                    id: user.id,
                    name: user.name,
                    isLeader: true,
                    status: 'accepted',
                },
            ],
            config,
        };
        this.matchmaking_queue.push(new_team);
        return new_team;
    }

    public inviteUser(player: Player, teamId: Team['id']) {
        const team = this.matchmaking_queue.find((t) => t.id === teamId);
        if (!team) {
            throw new NotFoundException('team does not exist');
        }

        const alreadyInTeam = team.players.some((p) => p.id === player.id);
        if (alreadyInTeam) {
            return;
        }

        const new_player: Player = {
            id: player.id,
            name: player.name,
            status: 'pending',
            isLeader: false,
        };

        team.players.push(new_player);
        // trigger event that user joined (todo later)
    }

    public acceptInvite(player: Player, teamId: Team['id']) {
        const team = this.matchmaking_queue.find((t) => t.id === teamId);
        if (!team) {
            throw new NotFoundException('team does not exist');
        }

        const teamPlayer = team.players.find((p) => p.id === player.id);
        if (!teamPlayer) {
            throw new NotFoundException('player not invited to this team');
        }

        teamPlayer.status = 'accepted';
        // trigger event that invite was accepted (todo later)
    }

    public leaveTeam(userId: Player['id'], teamId: Team['id']) {
        const teamIndex = this.matchmaking_queue.findIndex(
            (t) => t.id === teamId,
        );
        if (teamIndex === -1) {
            throw new NotFoundException('team does not exist');
        }

        const team = this.matchmaking_queue[teamIndex];
        const playerIndex = team.players.findIndex(
            (p) => p.id === userId,
        );
        if (playerIndex === -1) {
            return;
        }

        const wasLeader = team.players[playerIndex].isLeader;
        team.players.splice(playerIndex, 1);

        if (team.players.length === 0) {
            this.matchmaking_queue.splice(teamIndex, 1);
            return;
        }
        if (wasLeader) {
            team.players[0].isLeader = true;
        }
        // trigger event that user left (todo later)
    }

    public matchMaking() 
    {
        // check if the team is full, create a team for it
        // fill the remining team for it
        if (this.matchmaking_queue.length < 2)
        {
            return ;
        }
        // select random team, check if it full and create room for it, otherwise,
    }
}
