"use client";
import {useMutation} from "@tanstack/react-query";
import {Pixelify_Sans} from "next/font/google";
import type React from "react";
import {useCallback, useRef, useState} from "react";
import {Button} from "@/components/atoms/button";
import GlobalLayout from "@/components/layouts/global-layout";
import {GameDescription} from "@/features/game/components/game-description";
import {GameHeroSection} from "@/features/game/components/game-hero";
import type {GameType} from "@/features/game/constants";

const pixelify = Pixelify_Sans({
	weight: ["400", "500"],
	subsets: ["latin"],
	variable: "--pixelify-sans",
});

const DialogTest: React.FC = () => {
	const dialogRef = useRef<HTMLDialogElement>(null);
	const [user, setUser] = useState<string>("bob");
	// const {} = $a
	const { mutate } = useMutation({
		mutationFn: (user: string) =>
			fetch(`${process.env.NEXT_PUBLIC_SERVER_URL}/users/login`, {
				method: "POST",
				body: JSON.stringify({ username: user }),
			}),
	});
	return (
		<dialog
			ref={dialogRef}
			aria-modal={true}
			className={
				"absolute top-0 left-0 z-1000 flex h-full w-full items-center justify-center bg-black/40"
			}
		>
			<div
				className={
					"z-1000 flex flex-col gap-4 border border-yellow-400 bg-background p-4 text-white"
				}
			>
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
				<Button
					onClick={() => {
						mutate(user);
						dialogRef.current?.close();
					}}
					className={"flex w-full justify-center"}
				>
					Login
				</Button>
			</div>
		</dialog>
	);
};

export default function Game() {
	const [game, setGame] = useState<GameType>("foot");
	// useLayoutEffect(() => {
	// 	main();
	// }, []);

	const toggleGame = useCallback(() => {
		setGame(game === "foot" ? "kittens" : "foot");
	}, [game]);

	return (
		<GlobalLayout>
			<DialogTest />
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
