import { PipeTransform, Injectable } from "@nestjs/common";
import { WsException } from "@nestjs/websockets";
import type { CardType } from "@ft_transcendence/shared";

const VALID_CARD_TYPES = new Set<CardType>([
	"exploding-kitten",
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

export interface NameCardPayload {
	selected_card_name: CardType;
}

@Injectable()
export class NameCardValidationPipe
	implements PipeTransform<unknown, NameCardPayload>
{
	transform(value: unknown): NameCardPayload {
		if (value == null || typeof value !== "object") {
			throw new WsException("Invalid payload: must be an object");
		}

		const payload = value as Record<string, unknown>;

		if (
			typeof payload["selected_card_name"] !== "string" ||
			!VALID_CARD_TYPES.has(payload["selected_card_name"] as CardType)
		) {
			throw new WsException(
				`Invalid payload: selected_card_name must be a valid card type`,
			);
		}

		return { selected_card_name: payload["selected_card_name"] as CardType };
	}
}
