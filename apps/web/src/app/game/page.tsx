"use client";
import { useQuery } from "@tanstack/react-query";
import {
	DotGothic16,
	Pixelify_Sans,
	Press_Start_2P,
	Silkscreen,
	Tomorrow,
} from "next/font/google";
import { useEffect, useLayoutEffect } from "react";
import GlobalLayout from "@/components/layouts/global-layout";
import { main } from "@/features/game/main";
import { $api } from "@/utils/api";

export default function Game() {
	useLayoutEffect(() => {
		main();
	}, []);

	return (
		<GlobalLayout>
			<canvas id="game" className={"w-full border-primary"} />
		</GlobalLayout>
	);
}
