"use client";
import { Button } from "@/components/atoms/button";
import { SendHorizontal } from "lucide-react";
import { useEffect, useRef } from "react";

export function WriteBox({
	handleSendMessage,
}: {
	handleSendMessage: (message: string) => boolean;
}) {
	const messageRef = useRef<HTMLInputElement | null>(null);
	useEffect(() => {
		messageRef.current?.focus();
	}, []);

	async function onSendMessage() {
		const message = messageRef.current?.value.trim();
		if (!message) return;
		const isSent = handleSendMessage(message);
		if (!isSent) return;
		messageRef.current!.value = "";
	}

	const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
		const messageBody = e.currentTarget.value.trim();
		if (messageBody.length > 0 && e.key === "Enter") {
			onSendMessage();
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
				onClick={onSendMessage}
			>
				<SendHorizontal
					size={150}
					className="text-white"
					onClick={onSendMessage}
				/>
			</Button>
		</div>
	);
}
