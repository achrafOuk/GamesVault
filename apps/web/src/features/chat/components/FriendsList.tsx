import { $api } from "@/utils/api";
import { ContactItem } from "./ContactItem";
import { useParams } from "next/navigation";
import { cn } from "@/lib/utils";
import { io, type Socket } from "socket.io-client";
import { useEffect, useRef } from "react";
import { useQueryClient, type InfiniteData } from "@tanstack/react-query";
import type { components } from "@/types/api";
import {
	updateInfiniteItemsCache,
	type InfiteItemCacheType,
	type Paginated,
} from "@/utils/query-cache-helpers";
import { useObservable } from "@/hooks/use-observable";

export function FriendsList() {
	const param = useParams();
	const currentChatId = param.id as number | undefined;
	// const {

	const {
		data: contactsPage,
		isLoading,
		isError,
		error: contactsError,
		fetchNextPage,
		hasNextPage,
		isFetchingNextPage,
	} = $api.useInfiniteQuery(
		"get",
		"/chat/contacts",
		{
			params: {
				query: { limit: 2 },
			},
		},
		{
			initialPageParam: 1,
			pageParamName: "page",
			getNextPageParam: (lastPage) => {
				console.log("lastPage:", lastPage);
				return lastPage.meta.page < lastPage.meta.totalPages
					? lastPage.meta.page + 1
					: undefined;
			},
		},
	);
	const queryClient = useQueryClient();
	const contactsQuery = $api.queryOptions("get", "/chat/contacts", {
		params: {
			query: { limit: 1 },
		},
	});
	const socketRef = useRef<Socket | null>(null);
	const contacts = contactsPage?.pages.flatMap((page) => page.data) || [];
	const listRef = useRef<HTMLElement | null>(null);
	useEffect(() => {
		if (isLoading || isError) return;
		socketRef.current = io(`${process.env.NEXT_PUBLIC_SOCKET_SERVER}/chat`, {
			withCredentials: true,
			transports: ["websocket", "polling"],
		});
		socketRef.current.emit("chat:subscribe-notification", {});

		socketRef.current.on(
			"chat:notifications",
			(data: components["schemas"]["ContactResponseDto"]) => {
				updateInfiniteItemsCache<components["schemas"]["ContactResponseDto"]>({
					queryClient,
					queryKey: contactsQuery.queryKey as readonly unknown[],
					oldData: contactsPage as InfiniteData<
						Paginated<components["schemas"]["ContactResponseDto"]>
					>,
					item: data,
					index: "first",
					limit: 50,
					compare: (a, b) => a.id !== b.id,
					oldItem: data,
				} satisfies InfiteItemCacheType<
					components["schemas"]["ContactResponseDto"]
				>);
			},
		);
		return () => {
			socketRef.current?.disconnect();
		};
	}, [isLoading, isError, contactsQuery.queryKey, queryClient, contactsPage]);
	const loadMoreRef = useObservable({
		hasNextPage,
		fetchNextPage,
		root: null,
		threshold: 0,
	});
	if (isLoading) return <div>Loading...</div>;
	if (isError)
		return <div>Error: {String(contactsError ?? "Request failed")}</div>;

	console.log("contacts:", contactsPage);

	return (
		<aside
			className={cn(
				currentChatId ? "hidden" : "",
				`w-full md:w-1/2 h-full p-4 md:flex  flex-col gap-2 border-r border-white/10`,
			)}
		>
			<p className="text-white text-2xl font-bold">Messages</p>
			<input
				type="text"
				placeholder="Search"
				className="w-full p-2 rounded-md bg-white/10"
			/>
			<section className="flex flex-col  max-h-[500px] overflow-y-auto">
				{contacts.map((contact) => (
					<ContactItem key={contact.id} contact={contact} />
				))}
				<div ref={loadMoreRef}></div>
			</section>
		</aside>
	);
}
