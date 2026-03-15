"use client";
import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { GameSideBar } from "@/components/organism/game-sidebar";
import { Header } from "@/components/organism/header";
import { $api } from "@/utils/api";

const PAGE_TITLES: Record<string, string> = {
	"/game": "Game",
	"/chat": "Chat",
	"/store": "Store",
	"/settings": "Settings",
	"/profile": "Profile",
	"/": "Dashboard",
};

function getPageTitle(pathname: string): string {
	if (PAGE_TITLES[pathname]) return PAGE_TITLES[pathname];
	for (const [path, title] of Object.entries(PAGE_TITLES)) {
		if (pathname.startsWith(path) && path !== "/") return title;
	}
	return "Ping Bang";
}

export default function GlobalLayout({ children }: { children: ReactNode }) {
	const pathname = usePathname();
	const title = getPageTitle(pathname);
	const { data: me } = $api.useQuery("get", "/auth/me");

	return (
		<main className={"flex h-full w-full bg-background"}>
			<GameSideBar />
			<div className={"flex grow flex-col"}>
				<Header
					title={title}
					nickname={me?.nickname}
					profilePic={me?.profilePic}
				/>
				<div className={"h-full w-full p-4"}>{children}</div>
			</div>
		</main>
	);
}
