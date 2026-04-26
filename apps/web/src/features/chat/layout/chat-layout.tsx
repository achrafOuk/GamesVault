"use client";
import GlobalLayout from "@/components/layouts/global-layout";
import type React from "react";
import { ChatComponent } from "../chat";

export function ChatLayout() {
	return (
		<GlobalLayout className="h-full w-full p-0">
			<ChatComponent />
		</GlobalLayout>
	);
}
