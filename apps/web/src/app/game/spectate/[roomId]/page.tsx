"use client";

import GlobalLayout from "@/components/layouts/global-layout";
import {
	GameOverOverlay,
	pressStart2P,
} from "@/features/game/components/organisms/game-over-overlay";
import { GameNotFound } from "@/features/game/components/organisms/game-not-found";
import { useSpectateRoom } from "@/features/game/hooks/use-game-room";

export default function SpectatePage() {
	const { results, error } = useSpectateRoom();

	return (
		<GlobalLayout>
			<div className="flex h-full w-full justify-center">
				<div className="w-[70%] items-center justify-center lg:w-full 2xl:w-[70%]">
					<div className="relative w-full">
						{error && <GameNotFound />}
						{results && !error && <GameOverOverlay results={results} />}
						<canvas id="game" className={`w-full ${pressStart2P.className} ${error ? "pointer-events-none opacity-20" : ""}`} />
					</div>
				</div>
			</div>
		</GlobalLayout>
	);
}
