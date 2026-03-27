import GlobalLayout from "@/components/layouts/global-layout";
import { ChatLayoutClient } from "./chat-client";

export default function ChatPage() {
	return (
		<GlobalLayout>
			<ChatLayoutClient />
		</GlobalLayout>
	);
}
