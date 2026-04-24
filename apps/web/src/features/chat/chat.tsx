"use client";

import { useParams } from "next/navigation";

function FriendsList() {
	return (
		<aside className="w-1/4 h-full bg-red-500 p-4">
			<p className="text-white text-2xl font-bold">Messages</p>
			<section></section>
		</aside>
	);
}

function ChatMessages() {
	return (
		<section className="w-3/4 h-full bg-blue-500 p-4">
			<p className="text-white text-2xl font-bold">Chat Messages</p>
		</section>
	);
}

export function ChatComponent() {
	const param = useParams();
	const chatId = param.chatId as string | undefined;

	return (
		<main className="flex flex-row h-screen w-screen gap-5">
			<FriendsList />
			<ChatMessages />
		</main>
	);
}
