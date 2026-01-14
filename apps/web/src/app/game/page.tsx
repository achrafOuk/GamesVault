"use client";
import {Pixelify_Sans} from "next/font/google";
import type React from "react";
import {useCallback, useRef, useState} from "react";
import {Button} from "@/components/atoms/button";
import GlobalLayout from "@/components/layouts/global-layout";
import {GameDescription} from "@/features/game/components/game-description";
import {GameHeroSection} from "@/features/game/components/game-hero";
import type {GameType} from "@/features/game/constants";
import {$api} from "@/utils/api";

const DialogTest: React.FC<{ open: boolean; onClose: () => void }> = ({
	open,
	onClose,
}) => {
	const dialogRef = useRef<HTMLDialogElement>(null);
	const [user, setUser] = useState<string>("bob");

	const { mutate } = $api.useMutation("post", "/users/login");

	return (
		<dialog
			ref={dialogRef}
			aria-modal={true}
			hidden={!open}
			open={open}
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
				<div className={"flex flex-col gap-1"}>
					<Button
						onClick={() => {
							mutate({
								body: {
									username: user,
								},
							});
							onClose();
						}}
						className={"flex w-full justify-center"}
					>
						Login
					</Button>
					<Button
						variant={"ghost"}
						onClick={onClose}
						className={"flex justify-center"}
					>
						Close
					</Button>
				</div>
			</div>
		</dialog>
	);
};

const pixelify = Pixelify_Sans({
	weight: ["400", "500"],
	subsets: ["latin"],
	variable: "--pixelify-sans",
});

export default function Game() {
	const [game, setGame] = useState<GameType>("foot");
	const [open, setOpen] = useState<boolean>(false);
	// useLayoutEffect(() => {
	// 	main();
	// }, []);

	const toggleGame = useCallback(() => {
		setGame(game === "foot" ? "kittens" : "foot");
	}, [game]);

	return (
		<GlobalLayout>
			<DialogTest open={open} onClose={() => setOpen(false)} />
			<div
				className={`flex ${pixelify.className} h-full w-full flex-col gap-2`}
			>
				<p className={"font-medium text-xl"}>Available Games</p>
				<Button
					onClick={() => {
						setOpen(true);
					}}
				>
					Login
				</Button>
				<GameHeroSection game={game} toggleGame={toggleGame} />
				<GameDescription game={game} />
			</div>
			{/*<canvas id="game" className={"w-full border-4 border-primary"} />*/}
		</GlobalLayout>
	);
}
