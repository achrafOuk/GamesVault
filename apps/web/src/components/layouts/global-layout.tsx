"use client";
import type React from "react";
import type { ReactNode } from "react";
import { Header } from "@/components/organism/header";
import {
	SideBar,
	SidebarProvider,
	useSidebarContext,
} from "@/components/organism/sidebar";

export default function GlobalLayout({ children }: { children: ReactNode }) {
	return (
		<main className={"flex h-full w-full bg-background"}>
			<SideBar>
				<SideBar.Header>Header</SideBar.Header>
				<SideBar.Group>
					<SideBar.Element>Element 1</SideBar.Element>
					<SideBar.Element>Element 2</SideBar.Element>
					<SideBar.Element>Element 3</SideBar.Element>
				</SideBar.Group>
			</SideBar>
			<div className={"flex grow flex-col"}>
				<Header title={"ft_transcendence"} />

				{children}
			</div>
		</main>
	);
}
