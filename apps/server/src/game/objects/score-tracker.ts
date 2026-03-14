import { MatchResult, MatchWinner, PlayerMatchStats } from '@ft_transcendence/shared';
import { Ball } from './ball';
import { Player } from '../interfaces/player';
import { Team } from './team';

export class ScoreTracker {
  private readonly stats = new Map<number, PlayerMatchStats>();

  register(playerId: number, nickname: string, team: 'red' | 'blue'): void {
    this.stats.set(playerId, {
      userId: playerId,
      nickname,
      team,
      goals: 0,
      assists: 0,
    });
  }

  recordGoal(
    scoringTeamKey: 'A' | 'B',
    ball: Ball,
    players: Map<number, Player>,
    teams: { A: Team; B: Team },
  ): void {
    const scorerId = ball.lastOwnerId ?? ball.ownerId;
    if (!scorerId) return;
    const scorer = players.get(scorerId);
    if (!scorer || scorer.teamId !== teams[scoringTeamKey].id) return;

    const scorerStats = this.stats.get(scorerId);
    if (scorerStats) scorerStats.goals += 1;

    const assistId = ball.lastAssistId;
    if (!assistId || assistId === scorerId) return;
    const assistPlayer = players.get(assistId);
    if (!assistPlayer || assistPlayer.teamId !== scorer.teamId) return;
    const assistStats = this.stats.get(assistId);
    if (assistStats) assistStats.assists += 1;
  }

  getMatchResult(
    teams: { A: Team; B: Team },
    displayTime: number,
  ): MatchResult {
    const playerStats = Array.from(this.stats.values());
    const blueScore = teams.A.getGoals();
    const redScore = teams.B.getGoals();

    let winner: MatchWinner = 'draw';
    if (redScore > blueScore) winner = 'red';
    if (blueScore > redScore) winner = 'blue';

    let mvpUserId: number | null = null;
    let bestScore = -1;
    for (const [playerId, stats] of this.stats) {
      const score = stats.goals * 2 + stats.assists;
      if (score > bestScore) {
        bestScore = score;
        mvpUserId = playerId;
      }
    }

    return { winner, blueScore, redScore, duration: displayTime, mvpUserId, playerStats };
  }
}
