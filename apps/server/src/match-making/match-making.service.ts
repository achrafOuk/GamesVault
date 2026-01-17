import { Injectable, NotFoundException } from '@nestjs/common';
import { UsersService } from 'src/users/users.service';

export interface User {
    id: number;
    username: string;
}

export interface Player extends User {
    isLeader: boolean;
    status: 'pending' | 'accepted';
    // teamId: null | number
}

export interface Team {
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

function areObjectsEqual(a:Object, b:Object) {
  const normalize = (obj) => {
    if (obj === null || typeof obj !== "object") return obj;
    if (Array.isArray(obj)) return obj.map(normalize);

    return Object.keys(obj)
      .sort()
      .reduce((acc, key) => {
        acc[key] = normalize(obj[key]);
        return acc;
      }, {});
  };

  return JSON.stringify(normalize(a)) === JSON.stringify(normalize(b));
}

@Injectable()
export class MatchMakingService {
    private matchmaking_queue: Team[];
    private teamId: number;

    constructor(
    private readonly userService: UsersService,
    ) {
        this.matchmaking_queue = [];
        this.teamId = 0;
    }
    public async getTeam(userId: User['id'])
    {
        return this.matchmaking_queue. find((team: Team)=> {
                return team.players.find((player:Player) => player.id === userId)
        });

    }
    public getTeamById(teamId: Team['id'])
    {
        return  this.matchmaking_queue.find((team: Team) => {
            return team.id === teamId
        })
    }
    public isPlayerInTeam(userId:User['id'], teamId: Team['id'])
    {
        let team =   this.matchmaking_queue.find((team: Team) => {
            return team.id === teamId
        })
        if (team)
        {
            return team.players.find((user:User) => {
                user.id === userId
            });
        }
        return false;
    }

    public async getTeamOrCreateNewOne(userId: User['id'], game: string)
    {
    
       let team = await this.getTeam(userId);
       if (team)
        return team;
       const user = await this.userService.findOneById(+userId);
       if (!user) {
            throw new NotFoundException('user does not exist');
       }
      let default_config: Team['config'];
      if (game === 'explosion_kittens') {
        default_config = {
          game_type: 'explosion_kittens',
          size: 2,
        };
      } else {
        default_config = {
          game_type: 'football',
          size: 2,
          time: 60,
        };
      }
      team = this.createTeam(user, default_config);
      return team;
    }

    public createTeam(user: User, config: Team['config']) {
        const new_team: Team = {
            id: this.teamId++,
            players: [
                {
                    id: user.id,
                    username: user.username,
                    isLeader: true,
                    status: 'accepted',
                    // teamId: this.teamId
                },
            ],
            config,
        };
        this.matchmaking_queue.push(new_team);
        return new_team;
    }

    public inviteUser(player: User, teamId: Team['id']) {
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
            username: player.username,
            status: 'pending',
            isLeader: false,
            // teamId
        };

        team.players.push(new_player);
        // trigger event that user joined (todo later)
    }

    public acceptInvite(player: User, teamId: Team['id']) {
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

    public leaveTeam(userId: User['id'], teamId: Team['id']) {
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
    private countAcceptedPlayersByConfig(config: Team['config']): number {
        return this.matchmaking_queue
            .filter(t => areObjectsEqual(t.config, config))
            .reduce(
                (sum, t) =>
                    sum + t.players.filter(p => p.status === 'accepted').length,
                0,
            );
    }

    private hasEnoughPlayers(config: Team['config']): boolean {
        const accepted = this.countAcceptedPlayersByConfig(config);

        if (config.game_type === 'explosion_kittens') {
            return accepted >= config.size;
        }

        if (config.game_type === 'football') {
            return accepted >= config.size * 2;
        }

        return false;
    }

    public matchMaking() 
    {
        let team: Team = this.matchmaking_queue[Math.floor(Math.random() * this.matchmaking_queue.length)];
        if (!this.hasEnoughPlayers(team.config))
        {
            return ;
        }
        this.removeFromWaitingQueue(team.id);
        if (team.players.length === team.config.size && team.config.game_type === "explosion_kittens")
        {
            console.log('the team is full'); 
            return; 
        }
        // get the players with the same game config
        // TODO: add better check to know if the current players can be matched toghter
        let teams_with_same_config = this.matchmaking_queue.filter((current_team:Team)=>{
            if (areObjectsEqual(current_team.config, team.config) && team.id !== current_team.id)
                return current_team;
        });

        if (teams_with_same_config.length === 0)
        {
            return ;
        }
        teams_with_same_config.sort((t1:Team, t2: Team) => t2.players.length - t1.players.length);
        if (team.config.game_type === "explosion_kittens")
        {
            // sort the players
            while (team.players.length !== team.config.size)
            {
                let needed_players = teams_with_same_config.filter((listed_team:Team)=>{
                    return listed_team.players.length === (team.config.size - team.players.length);
                });
                let other:Team = needed_players[0];
                teams_with_same_config = teams_with_same_config.filter((listed_team:Team) => listed_team.id !== other.id);
                team.players = {...team.players, ...other.players};
                this.removeFromWaitingQueue(other.id);
            }
        }
        else if (team.config.game_type === "football")
        {
            while (team.players.length !== team.config.size)
            {
                let needed_players = teams_with_same_config.filter((listed_team:Team)=>{
                    return listed_team.players.length === (team.config.size - team.players.length);
                });
                let other:Team = needed_players[0];
                teams_with_same_config = teams_with_same_config.filter((listed_team:Team) => listed_team.id !== other.id);
                team.players = {...team.players, ...other.players};
                this.removeFromWaitingQueue(other.id);
            }
            // find remaning members for the other 
            let team1 = teams_with_same_config[0];
            this.removeFromWaitingQueue(team1.id);
            while (team1.players.length !== team1.config.size)
            {
                let needed_players = teams_with_same_config.filter((listed_team:Team)=>{
                    return listed_team.players.length === (team1.config.size - team1.players.length);
                });
                let other:Team = needed_players[0];
                teams_with_same_config = teams_with_same_config.filter((listed_team:Team) => listed_team.id !== other.id);
                team1.players = {...team1.players, ...other.players};
                this.removeFromWaitingQueue(other.id);
            }
        }
        // filter the teams with the 
    }

    public removeFromWaitingQueue(team_id:Team['id'])
    {
        this.matchmaking_queue = this.matchmaking_queue.filter((team:Team) => team.id !== team_id);
    }
}
