"use client";

import { useQuery } from "@tanstack/react-query";
import { RotateCcw } from "lucide-react";
import { Press_Start_2P } from "next/font/google";
import { useParams } from "next/navigation";
import { useEffect, useRef } from "react";
import { Button } from "@/components/atoms/button";
import GlobalLayout from "@/components/layouts/global-layout";
import { main } from "@/features/game/main";
import { $api } from "@/utils/api";

const pressStart2P = Press_Start_2P({ subsets: ["latin"], weight: "400" });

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
						className={`absolute ${pressStart2P.className} top-0 right-0 flex h-full w-full flex-col items-center justify-center bg-gray-800/50 text-white`}
						id="game-over"
					>
						<h2 className="font-semibold text-2xl">Team A Won !</h2>
						<div
							className={"mt-5 flex items-center gap-5 font-semibold text-5xl"}
						>
							<div className="flex flex-col gap-2 text-green-400">
								<p className="text-sm">Team A</p>
								<div className="border-2 border-green-400 p-6">
									<p>5</p>
								</div>
							</div>
							<p>:</p>
							<div className="flex flex-col gap-2 text-red-500">
								<p className="text-sm">Team B</p>
								<div className="border-2 border-red-500 p-6">
									<p>5</p>
								</div>
							</div>
						</div>
						<div>
							<p>Joe san</p>
						</div>
						<div>
							<Button
								variant="glow"
								className={
									"rounded-none border-2 bg-amber-400 text-gray-700 uppercase shadow-amber-300/50 hover:bg-amber-500 focus:ring-4 focus:ring-amber-300"
								}
							>
								<RotateCcw />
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
