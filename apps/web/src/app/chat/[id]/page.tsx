"use client";

import GlobalLayout from "@/components/layouts/global-layout";
import { ChatComponent } from "@/features/chat";

export default function ChatPage({ params }: { params: { id: string } }) {
	return (
		<GlobalLayout>
			<ChatComponent />
		</GlobalLayout>
	);
}
