"use client";
import {Pixelify_Sans} from "next/font/google";
import {useCallback, useState} from "react";
import GlobalLayout from "@/components/layouts/global-layout";
import {GameDescription} from "@/features/game/components/game-description";
import {GameHeroSection} from "@/features/game/components/game-hero";

const pixelify = Pixelify_Sans({
	weight: ["400", "500"],
	subsets: ["latin"],
	variable: "--pixelify-sans",
});

export default function Game() {
	const [game, setGame] = useState<"foot" | "kittens">("foot");
	// useLayoutEffect(() => {
	// 	main();
	// }, []);

	const toggleGame = useCallback(() => {
		setGame(game === "foot" ? "kittens" : "foot");
	}, [game]);

	return (
		<GlobalLayout>
			<div
				className={`flex ${pixelify.className} h-full w-full flex-col gap-2`}
			>
				<p className={"font-medium text-xl"}>Available Games</p>
				<GameHeroSection game={game} toggleGame={toggleGame} />
				<GameDescription game={game} />
			</div>
			{/*<canvas id="game" className={"w-full border-4 border-primary"} />*/}
		</GlobalLayout>
	);
}
