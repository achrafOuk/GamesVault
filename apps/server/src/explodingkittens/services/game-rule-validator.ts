import { CardType, Player } from "@ft_transcendence/shared";
import { ExplodingkittensroomsService } from "../explodingkittensrooms.service";

type Response<T extends any = null> =
	| {
			type: "error";
			message: string;
	  }
	| {
			type: "success";
			data?: T;
	  };

export class GameRuleValidator {
	constructor(private readonly gameManager: ExplodingkittensroomsService) {}

	private canSelectPlayer(playerId: Player["id"]): Response {
		if (!this.gameManager.canPlayerTakeAction(playerId)) {
			return { type: "error", message: "you are dead or disconnected" };
		}

		const requester = this.gameManager.getPlayer(playerId);
		if (!requester) {
			return { type: "error", message: "you are not in the room" };
		}
		if (requester.status !== "select_player") {
			return { type: "error", message: "you cannot select a player" };
		}
		return { type: "success" };
	}

	public isValidSelectMove(
		selecter: Player | undefined,
		selected: Player | undefined,
	): Response {
		if (!selecter) {
			return { type: "error", message: "you are not is not in the room" };
		}
		if (!selected) {
			return { type: "error", message: "selected player is not in the room" };
		}
		const canPlayerSelect = this.canSelectPlayer(selecter.id);
		if (canPlayerSelect.type === "error") {
			return canPlayerSelect;
		}
		if (selected.id === selecter.id) {
			return { type: "error", message: "you cannot select yourself" };
		}
		if (selected.status === "offline" || !selected.isAlive) {
			return { type: "error", message: "you cannot select this player" };
		}

		const active = this.gameManager.getActiveCardData();
		if (active.selected_card_name === "favor" && selected.hand.length === 0) {
			return {
				type: "error",
				message: "that player has no cards to give",
			};
		}

		return { type: "success" };
	}

	public playerCanNameCard(
		playerId: Player["id"],
		cardName: CardType,
		validCardNames: CardType[],
	) {
		if (!this.gameManager.canPlayerTakeAction(playerId)) {
			return { type: "error", message: "you are dead or disconnected" };
		}
		const requester = this.gameManager.getPlayer(playerId);
		if (!requester) {
			return { type: "error", message: "you are not in the room" };
		}
		if (requester.status !== "name_card") {
			return { type: "error", message: "you cannot name a card" };
		}
		if (!validCardNames.includes(cardName))
			return { error: "invalid card name" };
		return { type: "success" };
	}
}
