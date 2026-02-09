"use client";

import { useQuery } from "@tanstack/react-query";
import { useParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import GlobalLayout from "@/components/layouts/global-layout";
import {
	GameOverOverlay,
	pressStart2P,
} from "@/features/game/components/organisms/game-over-overlay";
import type { MatchResults } from "@/features/game/types";
import { $api } from "@/utils/api";
import { main } from "@/features/game/main";
import { socketManager } from "@/utils/socket-manager";

export default function GamePage() {
	const params = useParams<{ roomId: string }>();
	const { roomId } = params;
	const initRef = useRef(false);
	const { data: me } = useQuery($api.queryOptions("get", "/auth/me"));
	const [results, setResults] = useState<MatchResults | null>(null);

	useEffect(() => {
		if (!roomId || !me?.id || initRef.current) return;
		initRef.current = true;
		main(roomId, me.id);
	}, [roomId, me?.id]);

	useEffect(() => {
		socketManager.connect("game");
		socketManager.on("game", "match_results", (res: MatchResults) => {
			setResults(res);
		});
		return () => {
		};
	}, [roomId, me?.id]);
	

	return (
		<GlobalLayout>
			<div className="h-full w-full">
				<div className="relative">
					{results && <GameOverOverlay results={results} />}
					<canvas id="game" className={`w-full ${pressStart2P.className}`} />
				</div>
			</div>
		</GlobalLayout>
	);
}
