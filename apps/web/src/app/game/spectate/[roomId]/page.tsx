"use client";

import GlobalLayout from "@/components/layouts/global-layout";
import {
	GameOverOverlay,
	pressStart2P,
} from "@/features/game/components/organisms/game-over-overlay";
import { useSpectateRoom } from "@/features/game/hooks/use-game-room";

export default function SpectatePage() {
	const { results } = useSpectateRoom();

	return (
		<GlobalLayout>
			<div className="flex h-full w-full justify-center">
				<div className="w-[70%] items-center justify-center lg:w-full 2xl:w-[70%]">
					<div className="relative w-full">
						{results && <GameOverOverlay results={results} />}
						<canvas id="game" className={`w-full ${pressStart2P.className}`} />
					</div>
				</div>
			</div>
		</GlobalLayout>
	);
}
