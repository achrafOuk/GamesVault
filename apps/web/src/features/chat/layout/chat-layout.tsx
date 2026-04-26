"use client";
import { Suspense } from "react";
import GlobalLayout from "@/components/layouts/global-layout";
import { ChatComponent } from "../chat";

export function ChatLayout() {
	return (
		<GlobalLayout className="h-full w-full p-0">
			<Suspense>
				<ChatComponent />
			</Suspense>
		</GlobalLayout>
	);
}
