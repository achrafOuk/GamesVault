import GlobalLayout from "@/components/layouts/global-layout";
import { ChatComponent } from "@/features/chat";
import { ChatLayout } from "@/features/chat/layout/chat-layout";

export default function ChatPage() {
	return (
		// <GlobalLayout className="h-full w-full p-0">
		// 	<ChatComponent />
		// </GlobalLayout>
		<ChatLayout />
	);
}
