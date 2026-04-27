"use client";

// biome-ignore assist/source/organizeImports: whatever
import { ChatBody } from "./components/ChatBody";
import { ContactsdsList } from "./components/ContactsList";

export function ChatComponent() {
	return (
		<main className="flex flex-row h-full">
			<ContactsdsList />
			<ChatBody />
		</main>
	);
}
