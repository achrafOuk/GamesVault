"use client";
import { useEffect } from "react";
import GlobalLayout from "@/components/layouts/global-layout";
import { main } from "@/features/game/utils/main";
import {useQuery} from "@tanstack/react-query";
import {$api} from "@/utils/api";

export default function Game() {
	useEffect(() => {
		main();
	}, []);

	return (
		<GlobalLayout>
			<canvas id="game" className={"h-full w-full border-4 border-primary"} />
		</GlobalLayout>
	);
}
