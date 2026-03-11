"use client";

import GlobalLayout from "@/components/layouts/global-layout";
import { UnsupportedDeviceOverlay } from "@/features/game/components/atoms/unsupported-device-overlay";
import {
	GameOverOverlay,
	pressStart2P,
} from "@/features/game/components/organisms/game-over-overlay";
import { GamePadOverlay } from "@/features/game/components/organisms/game-pad-overlay";
import { useGameRoom } from "@/features/game/hooks/use-game-room";
import { useDeviceSupport } from "@/hooks/use-device-support";

export default function GamePage() {
	const device = useDeviceSupport();
	const canJoin = device.ready && device.isSupported;

	const { results, handleTouchDirection, handleShoot } = useGameRoom({
		enabled: canJoin,
	});

	return (
		<GlobalLayout>
			<div className="flex h-full w-full justify-center">
				<div className="w-[70%] items-center justify-center lg:w-full 2xl:w-[70%]">
					<div className="relative w-full">
						{results && <GameOverOverlay results={results} />}

						{device.isMobile && canJoin && !results && (
							<GamePadOverlay
								onDirectionChange={handleTouchDirection}
								onShootPressed={handleShoot}
							/>
						)}

						{device.ready && !device.isSupported && (
							<UnsupportedDeviceOverlay />
						)}

						<canvas
							id="game"
							className={`w-full ${pressStart2P.className} ${
								device.ready && !device.isSupported
									? "pointer-events-none opacity-20"
									: ""
							}`}
						/>
					</div>
				</div>
			</div>
		</GlobalLayout>
	);
}
