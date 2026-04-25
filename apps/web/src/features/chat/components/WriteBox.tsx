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
	console.log("socket:", socket == null);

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
			socket?.emit("chat:join", { chatId: Number(chatId) });
			socket?.on("chat:new_message", (data) => {
				console.log("chat:new_message:", data);
			});
			messageRef.current!.value = "";
			return () => {
				socket?.off("chat:new_message", (data) => {
					console.log("chat:new_message:", data);
				});
			};
		}
	}

	const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
		const messageBody = e.currentTarget.value.trim();
		if (messageBody.length > 0 && e.key === "Enter") {
			handleSendMessage();
		}
	};
	// const mutate = $api.useMutation("post", "/chat/messages/{chatId}", {
	// 	meta: {
	// 		invalidatesQueries: ["get", "/chat/messages/{chatId}"],
	// 	},
	// });
	// const messagesQuery = $api.queryOptions("get", "/chat/messages/{chatId}", {
	// 	params: { path: { chatId: Number(chatId) } },
	// });

	// const handleSendMessage = () => {
	// 	const message = messageRef.current?.value.trim();
	// 	if (message && message.length > 0) {
	// 		mutate.mutate(
	// 			{
	// 				params: { path: { chatId: Number(chatId) } },
	// 				body: { message: message },
	// 			},
	// 			{
	// 				onSuccess: () => {
	// 					addListItem<components["schemas"]["ChatMessageResponseDto"]>(
	// 						queryClient,
	// 						messagesQuery.queryKey,
	// 						{
	// 							id: -1,
	// 							content: message,
	// 							sendAt: new Date().toISOString(),
	// 							isMine: true,
	// 						},
	// 					);
	// 					if (messageRef.current) {
	// 						messageRef.current.value = "";
	// 					}
	// 				},
	// 				onError: (error) => {
	// 					removeListItem(queryClient, messagesQuery.queryKey, -1);
	// 					console.log("error", error);
	// 				},
	// 			},
	// 		);
	// 	}
	// };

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
