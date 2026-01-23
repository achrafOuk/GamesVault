"use client";
import {Pixelify_Sans} from "next/font/google";
import React, {useLayoutEffect} from "react";
import {startTransition, useState, ViewTransition} from "react";
import {Button} from "@/components/atoms/button";
import {Dialog, DialogBody, DialogTrigger} from "@/components/atoms/dialog";
import GlobalLayout from "@/components/layouts/global-layout";
import {GameDescription} from "@/features/game/components/organisms/game-description";
import {GameHeroSection} from "@/features/game/components/organisms/game-hero";
import type {GameType} from "@/features/game/constants";
import {$api} from "@/utils/api";
import {main} from "@/features/game/main";
import {AddFriendDialog} from "@/features/game/components/molecules/add-friend-dialog";
import {FriendRequestsDialog} from "@/features/game/components/molecules/friend-requests-dialog";

const pixelify = Pixelify_Sans({
	weight: ["400", "500"],
	subsets: ["latin"],
	variable: "--pixelify-sans",
	preload: false,
});

export default function Game() {
	const [game, setGame] = useState<GameType>("foot");
	// useLayoutEffect(() => {
	// 	main();
	// }, []);

	const toggleGame = () =>
		startTransition(() => {
			setGame(game === "foot" ? "kittens" : "foot");
		});

	return (
		<GlobalLayout>
			<div className={"flex gap-2"}>
				<AddFriendDialog/>
				<FriendRequestsDialog/>
			</div>
			<ViewTransition>
				<div
					className={`flex ${pixelify.className} h-full w-full flex-col gap-2`}
				>
					<div>
						<p className={"font-medium text-xl"}>Available Games</p>
					</div>
					<GameHeroSection game={game} toggleGame={toggleGame} />
					<GameDescription game={game} />
				</div>
			</ViewTransition>
			<canvas id={"game"} className={"w-full"}/>
		</GlobalLayout>
	);
}
