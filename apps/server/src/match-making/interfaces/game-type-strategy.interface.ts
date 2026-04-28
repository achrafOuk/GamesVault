import { TeamDto } from '../dto/team.dto';

export interface IGameTypeStrategy {
  /**
   * Get the game type identifier
   */
  getGameType(): 'football' | 'explosion_kittens';

  /**
   * Get minimum players required for a single team
   */
  getMinPlayersPerTeam(): number;

  /**
   * Validate if the config has correct structure
   */
  validateConfig(config: TeamDto['config']): boolean;

  /**
   * Get total players needed to start a match
   */
  getTotalPlayersNeeded(teamSize: number): number;
}
