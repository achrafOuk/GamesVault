"use client";
import {useEffect, useLayoutEffect} from "react";
import GlobalLayout from "@/components/layouts/global-layout";
import { main } from "@/features/game/utils/main";
import {useQuery} from "@tanstack/react-query";
import {$api} from "@/utils/api";

export default function Game() {
	useLayoutEffect(() => {
		main();
	}, []);

	return (
		<GlobalLayout>
			<canvas id="game" className={"w-full border-4- border-primary"} />
		</GlobalLayout>
	);
}
