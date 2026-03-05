"use client";

import { useQuery } from "@tanstack/react-query";
import { useParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import GlobalLayout from "@/components/layouts/global-layout";
import {
	GameOverOverlay,
	pressStart2P,
} from "@/features/game/components/organisms/game-over-overlay";
import { GamePadOverlay } from "@/features/game/components/organisms/game-pad-overlay";
import { InputManager } from "@/features/game/input/input-manager";
import { main } from "@/features/game/main";
import type { ControlDirection, MatchResults } from "@/features/game/types";
import { useIsMobile } from "@/hooks/use-mobile";
import { $api } from "@/utils/api";

export default function GamePage() {
	const params = useParams<{ roomId: string }>();
	const { roomId } = params;
	const initRef = useRef(false);
	const inputManagerRef = useRef<InputManager | null>(null);
	const { data: me } = useQuery($api.queryOptions("get", "/auth/me"));
	const [results, setResults] = useState<MatchResults | null>(null);
	const match = useQuery(
		$api.queryOptions("get", "/game/{matchId}", {
			params: {
				path: {
					matchId: 0,
				},
			},
		}),
	);

	useEffect(() => {
		if (!roomId || !me?.id || initRef.current || match.data || match.isLoading)
			return;
		initRef.current = true;
		const inputManager = new InputManager();
		inputManagerRef.current = inputManager;
		let cleanup: (() => void) | undefined;
		let disposed = false;

		void main(roomId, me.id, inputManager, setResults).then((stop) => {
			if (disposed) {
				stop();
				return;
			}
			cleanup = stop;
		});

		return () => {
			disposed = true;
			cleanup?.();
			inputManagerRef.current = null;
			initRef.current = false;
		};
	}, [roomId, me?.id, match.data, match.isLoading]);

	const isMobile = useIsMobile();

	const handleTouchDirection = (direction: ControlDirection | null) => {
		inputManagerRef.current?.setTouchDirections(direction);
	};

	const handleShoot = (isPressed: boolean) => {
		inputManagerRef.current?.setTouchAction("kick", isPressed);
	};

	return (
		<GlobalLayout>
			<div className="flex h-full w-full justify-center">
				<div className="w-[70%] items-center justify-center max-2xl:w-full">
					<div className="relative w-full">
						{results && <GameOverOverlay results={results} />}
						{isMobile && (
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
