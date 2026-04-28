import { TeamDto } from './dto/team.dto';
import { PlayerDto } from './dto/Player.dto';

/**
 * Compare two objects for deep equality, ignoring property order
 */
export function areObjectsEqual(a: object, b: object): boolean {
  const normalize = (obj: any): any => {
    if (obj === null || typeof obj !== 'object') return obj;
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

/**
 * Find a player in a team by player ID
 */
export function getPlayerByTeamAndId(
  team: TeamDto,
  playerId: number,
): PlayerDto | undefined {
  return team.players.find((p) => p.id === playerId);
}

/**
 * Check if all players in a team have accepted the invite
 */
export function isAllPlayersAccepted(team: TeamDto): boolean {
  return team.players.every((p) => p.status === 'unready' || p.status === 'ready');
}

/**
 * Count players with 'accepted' status in a team
 */
export function countAcceptedPlayers(team: TeamDto): number {
  return team.players.filter((p) => p.status === 'unready' || p.status === 'ready').length;
}

/**
 * Check if a player is in a team
 */
export function isPlayerInTeam(userId: number, team: TeamDto): boolean {
  return team.players.some((p) => p.id === userId);
}

/**
 * Check if a player is invited to a team
 */
export function isPlayerInvitedToTeam(userId: number, team: TeamDto): boolean {
  return team.invitedPlayers.some((p) => p.id === userId);
}

/**
 * Get the team leader
 */
export function getTeamLeader(team: TeamDto): PlayerDto | undefined {
  return team.players.find((p) => p.isLeader);
}

/**
 * Check if a player is the team leader
 */
export function isPlayerTeamLeader(userId: number, team: TeamDto): boolean {
  const player = getPlayerByTeamAndId(team, userId);
  return player ? player.isLeader : false;
}
