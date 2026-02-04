"use client";

import { useParams } from "next/navigation";
import { useEffect } from "react";
import GlobalLayout from "@/components/layouts/global-layout";
import { FootBall } from "@/features/game/utils/foot";
import { main } from "@/features/game/main";

export default function GamePage() {
	const params = useParams<{ roomId: string }>();
	const { roomId } = params;

	useEffect(() => {
        main();
		console.log("Room ID:", roomId);
	}, [roomId]);

	return (
		<GlobalLayout>
			<div className="h-full w-full bg-red-300 p-10">{roomId}</div>
		</GlobalLayout>
	);
}
