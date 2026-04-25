import { $api } from "@/utils/api";
import { ContactItem } from "./ContactItem";
import { useParams } from "next/navigation";
import { cn } from "@/lib/utils";
import { socketManager } from "@/utils/socket-manager";
import { io, Socket } from "socket.io-client";
import { useEffect, useEffectEvent, useRef } from "react";
import { addListItem, removeListItem } from "@/utils/query-cache-helpers";
import { useQueryClient } from "@tanstack/react-query";

export function FriendsList() {
	const param = useParams();
	const currentChatId = param.id as number | undefined;
	const {
		data: contacts,
		isLoading,
		isError,
	} = $api.useQuery("get", "/chat/contacts");
	const queryClient = useQueryClient();
	const contactsQuery = $api.queryOptions("get", "/chat/contacts");
	const socketRef = useRef<Socket | null>(null);
	useEffect(() => {
		if (isLoading || isError) return;
		socketRef.current = io(`${process.env.NEXT_PUBLIC_SOCKET_SERVER}/chat`, {
			withCredentials: true,
			transports: ["websocket", "polling"],
		});
		socketRef.current.emit("chat:subscribe-notification", {});
		socketRef.current.on("chat:notifications", (data) => {
			removeListItem(queryClient, contactsQuery.queryKey, data.id);
			addListItem(queryClient, contactsQuery.queryKey, data, "top");
			console.log("chat:notifications:", data);
		});
		return () => {
			socketRef.current?.disconnect();
		};
	}, [isLoading, isError, contactsQuery.queryKey, queryClient]);
	if (isLoading) return <div>Loading...</div>;
	if (isError) return <div>Error: {isError?.message}</div>;

	console.log("contacts:", contacts);

	return (
		<aside
			className={cn(
				currentChatId ? "hidden" : "",
				`w-1/4 h-full  p-4 md:flex flex-col gap-2 border-r border-white/10`,
			)}
		>
			<p className="text-white text-2xl font-bold">Messages</p>
			<input
				type="text"
				placeholder="Search"
				className="w-full p-2 rounded-md bg-white/10"
			/>
			<section className="flex flex-col  max-h-[600px] overflow-y-auto">
				{contacts?.map((contact) => (
					<ContactItem key={contact.id} contact={contact} />
				))}
			</section>
		</aside>
	);
}
