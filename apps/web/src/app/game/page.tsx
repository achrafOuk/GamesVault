"use client";
import {Pixelify_Sans} from "next/font/google";
import type React from "react";
import {startTransition, useState, ViewTransition} from "react";
import {Button} from "@/components/atoms/button";
import {Dialog, DialogBody, DialogTrigger} from "@/components/atoms/dialog";
import GlobalLayout from "@/components/layouts/global-layout";
import {GameDescription} from "@/features/game/components/organisms/game-description";
import {GameHeroSection} from "@/features/game/components/organisms/game-hero";
import type {GameType} from "@/features/game/constants";
import {$api} from "@/utils/api";

const pixelify = Pixelify_Sans({
	weight: ["400", "500"],
	subsets: ["latin"],
	variable: "--pixelify-sans",
	preload: false,
});
const DialogTest: React.FC = () => {
	const [user, setUser] = useState<string>("bob");

	const { mutate } = $api.useMutation("post", "/users/login");

	return (
		<Dialog>
			<DialogTrigger>
				<Button>Open</Button>
			</DialogTrigger>
			<DialogBody>
				<div>
					<p className={"font-semibold text-xl"}>Test Login</p>
					<p className={"text-sm"}>select a user to log in</p>
				</div>
				<select
					value={user}
					onChange={(e) => {
						setUser(e.target.value);
					}}
					className={"bg-secondary p-2"}
				>
					<option value={"alice"}>Alice</option>
					<option value={"bob"}>Bob</option>
				</select>
				<div className={"flex flex-col gap-1"}>
					<Button
						onClick={() => {
							mutate({
								body: {
									username: user,
								},
							});
						}}
						className={"flex w-full justify-center"}
					>
						Login
					</Button>
				</div>
			</DialogBody>
		</Dialog>
	);
};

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
			<DialogTest />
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
		</GlobalLayout>
	);
}
