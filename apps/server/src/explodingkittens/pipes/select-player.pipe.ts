import { PipeTransform, Injectable } from "@nestjs/common";
import { WsException } from "@nestjs/websockets";
import type { Player } from "@ft_transcendence/shared";

@Injectable()
export class SelectPlayerValidationPipe
	implements PipeTransform<unknown, Player["id"]>
{
	transform(value: unknown): Player["id"] {
		if (typeof value !== "number" || !Number.isInteger(value) || value <= 0) {
			throw new WsException(
				"Invalid payload: selectedPlayerId must be a positive integer",
			);
		}
		return value;
	}
}
