import { PipeTransform, Injectable } from "@nestjs/common";
import { WsException } from "@nestjs/websockets";
import type { CardType, MakeMove } from "@ft_transcendence/shared";

const VALID_ACTIONS = new Set([
	"play_card",
	"end_turn",
	"play_nope",
	"refuse_to_play_nope",
	"defuse",
	"ek_explode",
	"select_card_to_give",
	"name_card",
]);

const VALID_CARD_TYPES = new Set<CardType>([
	"defuse",
	"skip",
	"attack",
	"shuffle",
	"see-future",
	"favor",
	"nope",
	"cat-tacocat",
	"cat-hairy",
	"cat-cattermelon",
	"cat-rainbow",
	"card-back",
	"cat-beard",
]);

@Injectable()
export class MakeMoveValidationPipe implements PipeTransform<unknown, MakeMove> {
	transform(value: unknown): MakeMove {
		if (value == null || typeof value !== "object") {
			throw new WsException("Invalid move: payload must be an object");
		}

		const move = value as Record<string, unknown>;

		if (typeof move["action"] !== "string" || !VALID_ACTIONS.has(move["action"])) {
			throw new WsException(`Invalid move: unknown action "${move["action"]}"`);
		}

		const action = move["action"];

		if (action === "play_card") {
			if (!Array.isArray(move["selected_card"])) {
				throw new WsException("Invalid move: play_card requires selected_card array");
			}
			if (!move["selected_card"].every((id: unknown) => typeof id === "number")) {
				throw new WsException("Invalid move: selected_card must be an array of numbers");
			}
		}

		if (action === "play_nope" || action === "select_card_to_give") {
			if (typeof move["card_id"] !== "number") {
				throw new WsException(`Invalid move: ${action} requires a numeric card_id`);
			}
		}

		if (action === "refuse_to_play_nope") {
			if (typeof move["player_id"] !== "number") {
				throw new WsException("Invalid move: refuse_to_play_nope requires a numeric player_id");
			}
		}

		if (action === "defuse") {
			if (typeof move["placement"] !== "number") {
				throw new WsException("Invalid move: defuse requires a numeric placement");
			}
		}

		if (action === "name_card") {
			if (
				typeof move["selected_card_name"] !== "string" ||
				!VALID_CARD_TYPES.has(move["selected_card_name"] as CardType)
			) {
				throw new WsException(
					`Invalid move: name_card requires a valid selected_card_name`,
				);
			}
		}

		return value as MakeMove;
	}
}
