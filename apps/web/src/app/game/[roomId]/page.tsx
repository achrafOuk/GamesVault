"use client";

import { useParams } from "next/navigation";
import { useEffect, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import GlobalLayout from "@/components/layouts/global-layout";
import { main } from "@/features/game/main";
import { $api } from "@/utils/api";
import { type Player } from "@ft_transcendence/shared";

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
				<canvas id="game" className="w-full" />
			</div>
		</GlobalLayout>
	);
}
