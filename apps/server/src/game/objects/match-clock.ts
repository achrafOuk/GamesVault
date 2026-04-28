import { TICK_RATE, MATCH_DISPLAY_TOTAL_SECONDS } from '../constants/game';

export class MatchClock {
  private tick = 0;
  private readonly matchClockScale: number;

  constructor(matchDurationMinutes: number) {
    const realMinutes = Math.max(1, matchDurationMinutes);
    this.matchClockScale = MATCH_DISPLAY_TOTAL_SECONDS / (realMinutes * 60);
  }

  advance(): void {
    this.tick++;
  }

  get currentTick(): number {
    return this.tick;
  }

  isSecondBoundary(): boolean {
    return this.tick % TICK_RATE === 0;
  }

  getDisplayTime(phase: 'regulation' | 'golden-goal'): number {
    const elapsedSeconds = Math.floor(this.tick / TICK_RATE);
    const scaledSeconds = Math.floor(elapsedSeconds * this.matchClockScale);
    if (phase === 'golden-goal') return scaledSeconds;
    return Math.min(scaledSeconds, MATCH_DISPLAY_TOTAL_SECONDS);
  }
}
