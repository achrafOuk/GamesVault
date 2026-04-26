import { Injectable } from "@nestjs/common";
import { TeamDto } from "../dto/team.dto";
import { FootballConfigDto } from "../dto/FootballConfig.dto";
import { TeamService } from "./team.service";
import { GameTypeStrategyFactory } from "../strategies/game-type-strategy.factory";
import {
	areObjectsEqual,
	countAcceptedPlayers,
	isAllPlayersAccepted,
} from "../match-making.utils";
import { UserDto } from "src/users/dto/user.dto";
import { GameService } from "src/game/game.service";
import {
	ExplodingkittensService,
	User,
} from "src/explodingkittens/explodingkittens.service";

@Injectable()
export class MatchmakingQueueService {
	constructor(
		private readonly teamService: TeamService,
		private readonly strategyFactory: GameTypeStrategyFactory,
		private readonly gameService: GameService,
		private readonly secondGameService: ExplodingkittensService,
	) {}

	/**
	 * Count total accepted players across all teams with the same config
	 */
	private countAcceptedPlayersByConfig(config: TeamDto["config"]): number {
		return this.teamService
			.getAllTeamsSearchForMatch()
			.filter((t) => areObjectsEqual(t.config, config))
			.reduce((sum, t) => sum + countAcceptedPlayers(t), 0);
	}

	/**
	 * Check if there are enough players in the queue to start a match
	 */
	private hasEnoughPlayers(config: TeamDto["config"]): boolean {
		const strategy = this.strategyFactory.getStrategyFromConfig(config);
		const acceptedCount = this.countAcceptedPlayersByConfig(config);
		const totalNeeded = strategy.getTotalPlayersNeeded(
			(config as any).size || 0,
		);
		return acceptedCount >= totalNeeded;
	}

	public async CancelMatchMaking(userId: UserDto["id"]) {
		try {
			await this.teamService.setSearchForMatch(userId, false);
		} catch (e: unknown) {
			////////console.log('Error cancelling matchmaking:', e);
		}
	}

	/**
	 * Perform matchmaking - find teams with matching configs and sufficient players
	 */
	public async matchMaking(userId: UserDto["id"]) {
		try {
			await this.teamService.setSearchForMatch(userId, true);
			const teams = this.teamService.getAllTeamsSearchForMatch();
			if (teams.length === 0) return null;

			// console.log("team before:", teams.length);
			// Pick a random team to start matching from
			const team = teams[Math.floor(Math.random() * teams.length)];
			// Check if enough players are available for this config
			if (!this.hasEnoughPlayers(team.config)) return null;

			// Find all other teams with the same config
			let sameConfigTeams = teams
				.filter(
					(t) => t.id !== team.id && areObjectsEqual(t.config, team.config),
				)
				.sort((a, b) => countAcceptedPlayers(b) - countAcceptedPlayers(a));

			if (sameConfigTeams.length === 0) return null;

			const strategy = this.strategyFactory.getStrategyFromConfig(team.config);

			// Collect players for the first team
			this.fillTeamWithPlayers(team, sameConfigTeams, strategy);
			const result: { team1: TeamDto; team2?: TeamDto; roomId?: string } = {
				team1: team,
			};

			sameConfigTeams = sameConfigTeams.filter(
				(t) => !this.teamService.isTeamInsideTheTeam(t, result.team1),
			);
			console.log("config:", sameConfigTeams);

			// For football, create a second team
			if (team.config.game_type === "football") {
				console.log("here");
				if (sameConfigTeams.length > 0) {
					const team2 = sameConfigTeams.shift()!;
					this.fillTeamWithPlayers(team2, sameConfigTeams, strategy);
					if (team2.players.length === 0) return null;
					this.removeFromWaitingQueue(team.id);
					this.removeFromWaitingQueue(team2.id);
					result.team2 = team2;
				}
			} else if (team.config.game_type === "explosion_kittens") {
				this.removeFromWaitingQueue(team.id);
			}

			// console.log("after:", teams.length);
			if (result?.team1 && result?.team2) {
				const team1PlayerIds = result.team1.players.map((p) => ({
					id: p.id,
					username: p.username,
				}));
				const team2PlayerIds = result.team2.players.map((p) => ({
					id: p.id,
					username: p.username,
				}));
				const matchDurationMinutes =
					result.team1.config.game_type === "football"
						? (result.team1.config as FootballConfigDto).time
						: 1;
				const fieldColor =
					result.team1.config.game_type === "football"
						? (result.team1.config as FootballConfigDto).field_color
						: undefined;
				const roomAssignment = this.gameService.createRoomWithTeams(
					team1PlayerIds,
					team2PlayerIds,
					matchDurationMinutes,
					result.team2.id, // teamAId (blue team)
					result.team1.id, // teamBId (red team)
					fieldColor as "green" | "black",
				);
				result.roomId = roomAssignment.roomId;
			} else if (result?.team1) {
				const team1PlayerIds: User[] = result.team1.players.map((p) => ({
					id: p.id,
					name: p.username,
					profilePic: p.imgUrl,
				}));
				const roomAssignment =
					this.secondGameService.createRoom(team1PlayerIds);
				result.roomId = roomAssignment.toString();
				//////console.log('room:', result.roomId);
			}
			return result;
		} catch (e: unknown) {
			console.error("----------------------------");
			console.error("match making:", e);
			console.error("----------------------------");
			return null;
		}
	}

	/**
	 * Fill a team with players from other teams in the queue
	 */
	private fillTeamWithPlayers(
		targetTeam: TeamDto,
		availableTeams: TeamDto[],
		strategy: any,
	): void {
		const maxSize = (targetTeam.config as any).size;

		while (
			countAcceptedPlayers(targetTeam) < maxSize &&
			availableTeams.length > 0
		) {
			const sourceTeam = availableTeams.shift();
			if (!sourceTeam) break;

			const acceptedPlayers = sourceTeam.players;

			const spacesAvailable = maxSize - countAcceptedPlayers(targetTeam);
			// Take only as many players as there is space
			const playersToAdd = acceptedPlayers.slice(0, spacesAvailable);
			targetTeam.players.push(...playersToAdd);
			//targetTeam.players = [...playersToAdd];
			this.teamService.removeTeam(sourceTeam.id);
			console.log("team:", this.teamService[targetTeam.id]);
		}
	}

	/**
	 * Notify players that a match has been found
	 */
	public notifyMatchFound(teams: TeamDto[]): void {
		// TODO: Implement notification logic
		// This should emit events to players that their match was found
		// and send game room information
		teams.forEach((team) => {
			team.players.forEach((player) => {
				// Notify each player
			});
		});
	}

	/**
	 * Remove a team from the matchmaking queue
	 */
	public removeFromWaitingQueue(teamId: TeamDto["id"]): void {
		// Teams are removed by TeamService, this is just a wrapper
		// for semantic clarity in matchmaking context
		this.teamService.removeTeam(teamId);
	}

	/**
	 * Check if a team is ready to start a match (all players accepted)
	 */
	public isTeamReadyForMatch(team: TeamDto): boolean {
		return isAllPlayersAccepted(team);
	}

	/**
	 * Get total accepted players in a team
	 */
	public getTeamAcceptedPlayerCount(team: TeamDto): number {
		return countAcceptedPlayers(team);
	}

	/**
	 * Get the required player count for a team config
	 */
	public getRequiredPlayerCount(config: TeamDto["config"]): number {
		const strategy = this.strategyFactory.getStrategyFromConfig(config);
		return strategy.getTotalPlayersNeeded((config as any).size || 0);
	}
}
