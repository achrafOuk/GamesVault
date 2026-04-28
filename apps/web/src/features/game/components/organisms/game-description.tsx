import type React from "react";
import { GAMES_METADATA, type GameType } from "@/features/game/constants";
import { useMatchmakeStore } from "@/features/game/stores/use-matchmake";

interface GameDescriptionProps {
	game?: GameType;
}

export const GameDescription: React.FC<GameDescriptionProps> = () => {
	const { game } = useMatchmakeStore();
	return (
		<div
			className={
				"flex w-full flex-col gap-1 border-3 border-yellow-400 bg-white/10 p-4"
			}
		>
			<p className={"font-medium text-yellow-400 uppercase md:text-xl"}>
				About the game
			</p>
			<p
				className={"max-w-7xl font-normal text-xs leading-relaxed md:text-base"}
			>
				{GAMES_METADATA[game].text}
			</p>
		</div>
	);
};
