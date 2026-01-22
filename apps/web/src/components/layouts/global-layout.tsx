"use client";
import type {ReactNode} from "react";
import {io} from "socket.io-client";
import {GameSideBar} from "@/components/organism/game-sidebar";
import {Header} from "@/components/organism/header";

export default function GlobalLayout({ children }: { children: ReactNode }) {
	io(`${process.env.NEXT_PUBLIC_SOCKET_SERVER}/presence`, {
		transports: ["websocket"],
		withCredentials: true,
	});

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
