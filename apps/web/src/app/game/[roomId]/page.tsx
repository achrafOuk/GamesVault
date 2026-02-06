"use client";

import { useQuery } from "@tanstack/react-query";
import { useParams } from "next/navigation";
import { useEffect, useRef } from "react";
import { Button } from "@/components/atoms/button";
import GlobalLayout from "@/components/layouts/global-layout";
import { tomorrowSans } from "@/components/organism/header";
import { main } from "@/features/game/main";
import { $api } from "@/utils/api";
import { pixelify } from "../page";

export default function GamePage() {
	const params = useParams<{ roomId: string }>();
	const { roomId } = params;
	const initRef = useRef(false);
	const { data: me } = useQuery($api.queryOptions("get", "/auth/me"));

	useEffect(() => {
		if (!roomId || !me?.id || initRef.current) return;
		initRef.current = true;
		main(roomId, String(me.id));
	}, [roomId, me?.id]);

	return (
		<GlobalLayout>
			<div className="h-full w-full">
				<div className="relative">
					<div
						className={`absolute ${pixelify.className} top-0 right-0 flex h-full w-full flex-col items-center justify-center bg-gray-800/50 text-white`}
						id="game-over"
					>
						<h2 className="font-semibold text-5xl">GAME OVER</h2>
						<div
							className={`mt-5 flex gap-5 font-semibold text-5xl ${tomorrowSans.className}`}
						>
							<p className="text-green-400">5</p>
							<p className="text-red-400">4</p>
						</div>
						<div>
							<Button
								className={`rounded-none border-2 bg-amber-400 text-gray-700 ${tomorrowSans.className} uppercase`}
							>
								Restart
							</Button>
						</div>
					</div>
					<canvas id="game" className="w-full" />
				</div>
			</div>
		</GlobalLayout>
	);
}
