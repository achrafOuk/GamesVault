export class Team {
  readonly id: string;
  readonly name: string;
  protected goals: number;
  protected playerIds: Set<string>;

  constructor(id: string, name: string) {
    this.id = id;
    this.name = name;
    this.goals = 0;
    this.playerIds = new Set();
  }

  addPlayer(player_id: string) {
    this.playerIds.add(player_id);
  }

  removePlayer(player_id: string) {
    this.playerIds.delete(player_id);
  }

  IncrementGoal = () => {
    this.goals += 1;
  }

  getGoals() {
    return this.goals;
  }

  size() {
    return this.playerIds.size;
  }
}
