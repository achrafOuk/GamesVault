"use client";

import GlobalLayout from "@/components/layouts/global-layout";
import {
	GameOverOverlay,
	pressStart2P,
} from "@/features/game/components/organisms/game-over-overlay";
import { GamePadOverlay } from "@/features/game/components/organisms/game-pad-overlay";
import { useGameRoom } from "@/features/game/hooks/use-game-room";
import { useIsMobile } from "@/hooks/use-mobile";

export default function GamePage() {
	const { results, handleTouchDirection, handleShoot } = useGameRoom();

	const isMobile = useIsMobile();

	return (
		<GlobalLayout>
			<div className="flex h-full w-full justify-center">
				<div className="w-[70%] items-center justify-center max-2xl:w-full">
					<div className="relative w-full">
						{results && <GameOverOverlay results={results} />}
						{isMobile && !results && (
							<GamePadOverlay
								onDirectionChange={handleTouchDirection}
								onShootPressed={handleShoot}
							/>
						)}
						<canvas id="game" className={`w-full ${pressStart2P.className}`} />
					</div>
				</div>
			</div>
		</GlobalLayout>
	);
}
