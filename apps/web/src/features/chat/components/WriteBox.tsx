"use client";
import { Button } from "@/components/atoms/button";
import type { components } from "@/types/api";
import { SendHorizontal } from "lucide-react";
import { useParams } from "next/navigation";
import { useEffect, useRef } from "react";
import type { Socket } from "socket.io-client";

export function WriteBox({ socket }: { socket: Socket }) {
	const messageRef = useRef<HTMLInputElement | null>(null);
	const params = useParams();
	const chatId = params.id as number | undefined;
	useEffect(() => {
		messageRef.current?.focus();
	}, []);

	useEffect(() => {
		if (!socket) return;
		const onNewMessage = (data: unknown) => {
			console.log("chat:new_message:", data);
		};
		socket.on("chat:new_message", onNewMessage);
		return () => {
			socket.off("chat:new_message", onNewMessage);
		};
	}, [socket]);

	async function handleSendMessage() {
		const message = messageRef.current?.value.trim();
		// console.log("message:", message);
		if (message && message.length > 0) {
			console.log("chatid:", socket == null ? "null" : "not null");
			socket?.emit(
				"chat:send_message",
				{ message, chatid: Number(chatId) },
				(adata: components["schemas"]["ChatMessageResponseDto"]) => {
					console.log("chat:send_message response:", adata);
				},
			);
			messageRef.current!.value = "";
		}
	}

	const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
		const messageBody = e.currentTarget.value.trim();
		if (messageBody.length > 0 && e.key === "Enter") {
			handleSendMessage();
		}
	};

	return (
		<div className="flex max-w-7xl mx-auto rounded-xl">
			<input
				ref={messageRef}
				className="w-full h-10  bg-white/10 p-2 text-white rounded-none focus:outline-none"
				placeholder="Write your message"
				onKeyDown={handleKeyDown}
			/>
			<Button
				variant="outline"
				className=" bg-white/10 rounded-none border-none text-white hover:bg-white/10! text-xl "
				onClick={handleSendMessage}
			>
				<SendHorizontal
					size={150}
					className="text-white"
					onClick={handleSendMessage}
				/>
			</Button>
		</div>
	);
}
