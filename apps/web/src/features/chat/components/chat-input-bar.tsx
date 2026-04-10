"use client";

import { SendHorizontal } from "lucide-react";
import type { FormEvent } from "react";
import { useRef, useState } from "react";
import { Input } from "@/components/atoms/input";

import { useSocketEmit } from "@/hooks/use-socket-event";

export const ChatInputBar = ({
	onSendMessage,
	onTyping,
	selectedChatId,
}: {
	onSendMessage: (text: string) => void;
	onTyping: (isTyping: boolean) => void;
	selectedChatId: number | null;
}) => {
	const [text, setText] = useState("");
	const typingTimerRef = useRef<NodeJS.Timeout | null>(null);
	const { emit: emitSocketEvent } = useSocketEmit("chat");

	const handleSubmit = (e: FormEvent) => {
		e.preventDefault();
		if (!text.trim()) return;
		onSendMessage(text);
		setText("");
		if (typingTimerRef.current) {
			clearTimeout(typingTimerRef.current);
		}
		onTyping(false);
	};

	const handleChange = (val: string) => {
		setText(val);
		if (selectedChatId && val) {
			emitSocketEvent("typing", { chatId: selectedChatId, isTyping: true });
		}
		onTyping(true);

		if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
		typingTimerRef.current = setTimeout(() => {
			if (selectedChatId) {
				emitSocketEvent("typing", { chatId: selectedChatId, isTyping: false });
			}
			onTyping(false);
		}, 2000);
	};

	return (
		<form
			onSubmit={handleSubmit}
			className={"flex items-center gap-3 bg-background/60 px-6 py-4 text-xs"}
		>
			<div className="relative flex-1">
				<Input
					placeholder="Type something to send..."
					className="w-full rounded-full border-none bg-[#d9d9d9]/10 px-4 pr-10 text-foreground text-xs"
					value={text}
					onChange={(e) => handleChange(e.target.value)}
				/>
				<button
					type="submit"
					className="-translate-y-1/2 absolute top-1/2 right-3 text-muted-foreground hover:text-foreground"
				>
					<SendHorizontal className="h-4 w-4" />
				</button>
			</div>
		</form>
	);
};
