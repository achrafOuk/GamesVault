"use client";
import {useQueryClient} from "@tanstack/react-query";
import type {ReactNode} from "react";
import {GameSideBar} from "@/components/organism/game-sidebar";
import {Header} from "@/components/organism/header";
import type {User} from "@/features/game/components/atoms/friend-accept";
import {useSocket} from "@/features/game/hooks/use-socket";
import {$api} from "@/utils/api";

export default function GlobalLayout({ children }: { children: ReactNode }) {
	const queryClient = useQueryClient();
	const friendsQuery = $api.queryOptions("get", "/friends");

	const updateUserOnlineStatus = (userId: number, isOnline: boolean) => {
		queryClient.setQueryData<User[]>(friendsQuery.queryKey, (old) => {
			if (!old) return old;

			return old.map((user) =>
				user.id === userId ? { ...user, isOnline } : user,
			);
		});
	};

	useSocket("presence", "connected", (userId: number) => {
		updateUserOnlineStatus(userId, true);
	});

	useSocket("presence", "disconnected", (userId: number) => {
		updateUserOnlineStatus(userId, false);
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
