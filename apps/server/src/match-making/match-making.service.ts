import {
	forwardRef,
	Inject,
	Injectable,
	NotFoundException,
	UnauthorizedException,
} from "@nestjs/common";
import { UsersService } from "src/users/users.service";
import {User} from "../users/entities/user.entity";



export interface Player {
	id: number;
	isLeader: boolean;
	status: "pending" | "accepted";
	username: string;
}

export interface Team {
	id: number;
	players: Player[];
	config:
		| {
				game_type: "football";
				size: number;
				time: number;
		  }
		| {
				game_type: "explosion_kittens";
				size: number;
		  };
}

function areObjectsEqual(a: object, b: object) {
	const normalize = (obj: any): any => {
		if (obj === null || typeof obj !== "object") return obj;
		if (Array.isArray(obj)) return obj.map(normalize);

		return Object.keys(obj)
			.sort()
			.reduce((acc: any, key) => {
				acc[key] = normalize(obj[key]);
				return acc;
			}, {});
	};

	return JSON.stringify(normalize(a)) === JSON.stringify(normalize(b));
}


@Injectable()
export class MatchMakingService {
	private matchmaking_queue: Map<number, Team>;
	private teamId = 0;

	constructor(
		@Inject(forwardRef(() => UsersService))
		private readonly userService: UsersService
	) {
		this.matchmaking_queue = new Map();
	}

	/* ---------- helpers ---------- */

	private get teams(): Team[] {
		return Array.from(this.matchmaking_queue.values());
	}

	/* ---------- queries ---------- */

	public async getTeam(userId: User["id"]): Promise<Team | undefined> {
		console.log("Getting team for user ID:", this.teams[0]?.players);
		console.log("Checking team:", typeof userId);
		return this.teams.find((team) => team.players.some((player) => player.id === userId));
	}

	public getTeamById(teamId: Team["id"]): Team | undefined {
		return this.matchmaking_queue.get(teamId);
	}

	public isPlayerInTeam(userId: User["id"], teamId: Team["id"]): boolean {
		const team = this.matchmaking_queue.get(teamId);
		if (!team) return false;

		return team.players.some((p) => p.id === userId);
	}

	public updateTeamConfig(
		userId: User["id"],
		teamId: Team["id"],
		config: Team["config"],
	) {
		const team = this.getTeamById(teamId);
		if (!team) {
			throw new NotFoundException("team does not exist");
		}
		if (!this.isPlayerInTeam(userId, teamId)) {
			throw new UnauthorizedException("team does not exist");
		}
		if (
			!team.players.filter(
				(player: Player) => player.id === userId && player.isLeader === true,
			)
		) {
			throw new UnauthorizedException(
				"you cannot change the config of the team",
			);
		}
		team.config = config;
		return team.config;
	}

	/* ---------- creation ---------- */

	public async getTeamOrCreateNewOne(
		userId: User["id"],
		game: string,
	): Promise<Team> {
		const team = await this.getTeam(userId);
		if (team) return team;

		const user = await this.userService.findOne(+userId);
		if (!user) {
			throw new NotFoundException("user does not exist");
		}

		const config: Team["config"] =
			game === "explosion_kittens"
				? { game_type: "explosion_kittens", size: 2 }
				: { game_type: "football", size: 2, time: 60 };

		return this.createTeam(user, config);
	}

	public createTeam(user: User, config: Team["config"]): Team {
		const newTeam: Team = {
			id: this.teamId++,
			players: [
				{
					id: user.id,
					username: user.firstName,
					isLeader: true,
					status: "accepted",
				},
			],
			config,
		};

		this.matchmaking_queue.set(newTeam.id, newTeam);
		return newTeam;
	}

	/* ---------- team actions ---------- */

	public inviteUser(player: User, teamId: Team["id"]) {
		const team = this.matchmaking_queue.get(teamId);
		if (!team) {
			throw new NotFoundException("team does not exist");
		}

		// check if player is already in team
		if (team.players.some((p) => p.id === player.id)) return;

		team.players.push({
			id: player.id,
			username: player.firstName,
			status: "pending",
			isLeader: false,
		});
	}

	public async acceptInvite(playerId: User["id"], teamId: Team["id"]) {
		const user_team = await this.getTeam(playerId);
		if (user_team?.id !== teamId) {
			throw new UnauthorizedException("You are already in another team");
		}
		const team = this.matchmaking_queue.get(teamId);
		if (!team) {
			throw new NotFoundException("team does not exist");
		}

		const teamPlayer = team.players.find((p) => p.id === playerId);
		if (!teamPlayer) {
			throw new NotFoundException("player was not invited to this team");
		}
		teamPlayer.status = "accepted";
	}

	public async declineInvite(playerId: User["id"], teamId: Team["id"]) {
		const user_team = await this.getTeam(playerId);
		if (user_team?.id !== teamId) {
			throw new UnauthorizedException("You are already in another team");
		}
		// TODO: need to check if user is on a team
		const team = this.matchmaking_queue.get(teamId);
		if (!team) {
			throw new NotFoundException("team does not exist");
		}
		const teamPlayer = team.players.find((p) => p.id === playerId);
		if (!teamPlayer) {
			throw new NotFoundException("player was not invited to this team");
		}
		team.players = team.players.filter((p) => p.id !== playerId);
	}

	public async leaveTeam(userId: User["id"], teamId: Team["id"]) {
		const team = this.matchmaking_queue.get(teamId);
		if (!team) {
			throw new NotFoundException("team does not exist");
		}

		const index = team.players.findIndex((p) => p.id === userId);
		if (index === -1) return;

		const wasLeader = team.players[index].isLeader;
		team.players.splice(index, 1);

		if (team.players.length === 0) {
			this.matchmaking_queue.delete(teamId);
			console.log("Team deleted as last player left", this.matchmaking_queue);
			return;
		}

		if (wasLeader) {
			team.players[0].isLeader = true;
		}
	}

	/* ---------- matchmaking ---------- */

	private countAcceptedPlayersByConfig(config: Team["config"]): number {
		return this.teams
			.filter((t) => areObjectsEqual(t.config, config))
			.reduce(
				(sum, t) =>
					sum + t.players.filter((p) => p.status === "accepted").length,
				0,
			);
	}

	private hasEnoughPlayers(config: Team["config"]): boolean {
		const accepted = this.countAcceptedPlayersByConfig(config);

		if (config.game_type === "explosion_kittens") {
			return accepted >= config.size;
		}

		if (config.game_type === "football") {
			return accepted >= config.size * 2;
		}

		return false;
	}

	// TODO: call those in gateway
	public matchMaking() {
		const teams = this.teams;
		if (teams.length === 0) return;

		const team = teams[Math.floor(Math.random() * teams.length)];

		if (!this.hasEnoughPlayers(team.config)) return;

		this.removeFromWaitingQueue(team.id);

		const sameConfigTeams = this.teams
			.filter((t) => t.id !== team.id && areObjectsEqual(t.config, team.config))
			.sort((a, b) => b.players.length - a.players.length);

		if (sameConfigTeams.length === 0) return;

		const fillTeam = (target: Team) => {
			while (target.players.length < target.config.size) {
				const other = sameConfigTeams.shift();
				if (!other) return;

				target.players.push(...other.players);
				this.removeFromWaitingQueue(other.id);
			}
		};

		fillTeam(team);

		if (team.config.game_type === "football" && sameConfigTeams.length) {
			const team2 = sameConfigTeams.shift()!;
			this.removeFromWaitingQueue(team2.id);
			fillTeam(team2);
		}
	}

	public removeFromWaitingQueue(teamId: Team["id"]) {
		this.matchmaking_queue.delete(teamId);
	}
}
