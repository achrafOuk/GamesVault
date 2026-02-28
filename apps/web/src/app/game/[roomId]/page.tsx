"use client";

import { useQuery } from "@tanstack/react-query";
import { useParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import GlobalLayout from "@/components/layouts/global-layout";
import {
	GameOverOverlay,
	pressStart2P,
} from "@/features/game/components/organisms/game-over-overlay";
import { main } from "@/features/game/main";
import type { MatchResults } from "@/features/game/types";
import { $api } from "@/utils/api";

export default function GamePage() {
	const params = useParams<{ roomId: string }>();
	const { roomId } = params;
	const initRef = useRef(false);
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
		main(roomId, me.id, setResults);
	}, [roomId, me?.id, match.data, match.isLoading]);

	return (
		<GlobalLayout>
			<div className="flex h-full w-full justify-center">
				<div className="w-[70%] items-center justify-center max-2xl:w-full">
					<div className="relative w-full">
						{results && <GameOverOverlay results={results} />}
						{/* <div className="absolute top-0 left-0 z-10 h-full w-full">
							<div className="" />
						</div> */}
						<canvas id="game" className={`w-full ${pressStart2P.className}`} />
					</div>
				</div>
			</div>
		</GlobalLayout>
	);
}
