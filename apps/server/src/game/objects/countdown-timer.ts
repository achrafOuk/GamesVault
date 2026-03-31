export class CountdownTimer {
  private _remaining = 0;

  get remaining(): number {
    return this._remaining;
  }

  get active(): boolean {
    return this._remaining > 0;
  }

  start(seconds: number): void {
    this._remaining = seconds;
  }

  reset(): void {
    this._remaining = 0;
  }

  /** Decrement by 1. Returns true when the timer just reached zero. */
  tick(): boolean {
    if (this._remaining <= 0) return false;
    this._remaining -= 1;
    return this._remaining === 0;
  }
}
