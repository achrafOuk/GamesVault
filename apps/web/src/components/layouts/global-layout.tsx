"use client";
import type {ReactNode} from "react";
import {GameSideBar} from "@/components/organism/game-sidebar";
import {Header} from "@/components/organism/header";

export default function GlobalLayout({ children }: { children: ReactNode }) {
	return (
		<main className={"flex h-full w-full bg-background"}>
			<GameSideBar />
			<div className={"flex grow flex-col"}>
				<Header title={"ft_transcendence"} />
				<div className={"h-full w-full p-4"}>{children}</div>
			</div>
		</main>
	);
}
