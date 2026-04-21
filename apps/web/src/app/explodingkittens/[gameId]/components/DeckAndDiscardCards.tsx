import { cn } from "@/lib/utils";
import {
	type Card as tCard,
	CARDS_ASSETS,
	type MakeMove,
	type Player,
	type PlayerClient,
} from "@ft_transcendence/shared";
import { Card } from "./Card";

export function DeckAndDiscardCards({
	deck,
	discard,
}: {
	deck: number;
	discard: tCard[];
}) {
	return (
		<div className="flex justify-center gap-5">
			<div className="w-[140px] h-[140px] flex flex-col items-center justify-center bg-cover bg-center">
				<Card card={CARDS_ASSETS["card-back"]} selectedCards={[]} />
				<div className="absolute bg-black/65 rounded-full p-[0.5%] h-[38px] w-[35px] flex justify-center items-center">
					{deck}{" "}
				</div>
			</div>

			<div
				className={cn(
					" w-[140px] h-[140px] flex flex-col items-center justify-center",
					discard.length === 0 ? "bg-gray-700" : "",
				)}
			>
				<div className="flex flex-col items-center">
					{discard.length > 0 ? (
						<Card
							key={discard[discard.length - 1].id}
							card={discard[discard.length - 1]}
						/>
					) : (
						<></>
						// <div> discard</div>
					)}
					{/* <div>{discard.length} discarded</div> */}
				</div>
			</div>
		</div>
	);
}
