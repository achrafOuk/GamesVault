export class Team {
    readonly id: string;
    readonly name: string;
    protected playerIds: Set<string>;

    constructor(id: string, name: string) {
        this.id = id;
        this.name = name;
        this.playerIds = new Set();
    }

    addPlayer(player_id: string) {
        this.playerIds.add(player_id);
    }

    removePlayer(player_id: string) {
        this.playerIds.delete(player_id);
    }

    size() {
        return this.playerIds.size;
    }
}