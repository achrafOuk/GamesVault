"use client";
import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { GameSideBar } from "@/components/organism/game-sidebar";
import { Header } from "@/components/organism/header";
import { cn } from "@/lib/utils";
import { SidebarProvider, useSidebarContext } from "@/providers/sidebar";
import { useQueryClient } from "@tanstack/react-query";
import { $api } from "@/utils/api";
import { useSocketConnection, useSocketEvent } from "@/hooks/use-socket-event";

const PAGE_TITLES: Record<string, string> = {
	"/game": "Game",
	"/chat": "Chat",
	"/store": "Store",
	"/settings": "Settings",
	"/profile": "Profile",
	"/dashboard": "Dashboard",
};

function getPageTitle(pathname: string): string {
	if (PAGE_TITLES[pathname]) return PAGE_TITLES[pathname];
	for (const [path, title] of Object.entries(PAGE_TITLES)) {
		if (pathname.startsWith(path) && path !== "/") return title;
	}
	return "Ping Bang";
}

export interface GlobalLayoutProps {
	children: ReactNode;
	className?: string;
}

export default function GlobalLayout({
	children,
	className,
}: GlobalLayoutProps) {
	return (
		<SidebarProvider>
			<GlobalLayoutContent className={className}>
				{children}
			</GlobalLayoutContent>
		</SidebarProvider>
	);
}

function GlobalLayoutContent({ children, className }: GlobalLayoutProps) {
	const { open } = useSidebarContext();
	const pathname = usePathname();
	const title = getPageTitle(pathname);
	const { data: me } = $api.useQuery("get", "/auth/me");
	const queryClient = useQueryClient();
	const socketEnabled = !!me;
	useSocketConnection("presence", { enabled: socketEnabled });

	// Global friend event listeners — always active so both sender and receiver get updates
	useSocketEvent(
		"presence",
		"friend_request_received",
		() => {
			queryClient.invalidateQueries({ queryKey: ["get", "/notifications"] });
			queryClient.invalidateQueries({ queryKey: ["get", "/friends/pending"] });
		},
		{ enabled: socketEnabled },
	);
	useSocketEvent(
		"presence",
		"friend_request_accepted",
		() => {
			queryClient.invalidateQueries({ queryKey: ["get", "/friends"] });
			queryClient.invalidateQueries({ queryKey: ["get", "/notifications"] });
		},
		{ enabled: socketEnabled },
	);
	useSocketEvent(
		"presence",
		"friend_list_updated",
		() => {
			queryClient.invalidateQueries({ queryKey: ["get", "/friends"] });
			queryClient.invalidateQueries({ queryKey: ["get", "/friends/pending"] });
			queryClient.invalidateQueries({ queryKey: ["get", "/notifications"] });
		},
		{ enabled: socketEnabled },
	);
	const { data: gameStats } = $api.useQuery(
		"get",
		"/game/stats/{userId}",
		{ params: { path: { userId: me?.id || 0 } } },
		{ enabled: !!me, staleTime: 0 },
	);

	const level = gameStats
		? Math.floor(
				((
					gameStats as {
						wins: number;
						totalGoals: number;
						totalAssists: number;
					}
				).wins *
					3 +
					(
						gameStats as {
							wins: number;
							totalGoals: number;
							totalAssists: number;
						}
					).totalGoals +
					(
						gameStats as {
							wins: number;
							totalGoals: number;
							totalAssists: number;
						}
					).totalAssists) /
					10,
			) + 1
		: 1;

	return (
		<main
			className={"relative flex h-full w-full overflow-x-hidden bg-background"}
		>
			<GameSideBar />
			<div
				className={cn(
					"flex min-w-0 grow flex-col transition-[margin] duration-300 ease-in-out",
					open ? "ml-0 md:ml-64" : "ml-0 md:ml-20",
				)}
			>
				<Header
					title={title}
					nickname={me?.nickname}
					quote={me?.quote}
					profilePic={me?.profilePic}
					level={level}
					userId={me?.id}
				/>
				<div className={cn("h-full w-full p-4", className)}>{children}</div>
			</div>
		</main>
	);
}
