import { $api } from "@/utils/api";
import { ContactItem } from "./ContactItem";
import { useParams, useSearchParams } from "next/navigation";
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
import { useQueryState, parseAsInteger, parseAsString } from "nuqs";
import { useDebounce } from "@/hooks/use-debounce";
import { Input } from "@/components/atoms/input";

export function FriendsList() {
	const param = useParams();
	const currentChatId = param.id as number | undefined;
	const [search, setSearch] = useQueryState(
		"search",
		parseAsString.withDefault(""),
	);
	console.log("search:", search);
	const limit = 2;
	// const {
	const debouncedSearch = useDebounce(search ?? "", 500);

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
				query: { limit, search: debouncedSearch },
			},
		},
		{
			initialPageParam: 1,
			pageParamName: "page",
			getNextPageParam: (lastPage) => {
				return lastPage.meta.page < lastPage.meta.totalPages
					? lastPage.meta.page + 1
					: undefined;
			},
		},
	);
	const queryClient = useQueryClient();
	const contactsQuery = $api.queryOptions("get", "/chat/contacts", {
		params: {
			query: { limit, search: debouncedSearch },
		},
	});
	const socketRef = useRef<Socket | null>(null);
	const contacts = contactsPage?.pages.flatMap((page) => page.data) || [];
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
				console.log("chat:notifications:", data);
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
	// if (isLoading) return <div>Loading...</div>;
	// if (isError)
	// 	return <div>Error: {String(contactsError ?? "Request failed")}</div>;

	return (
		<aside
			className={cn(
				currentChatId ? "hidden" : "",
				`w-full md:w-1/2 h-full p-4 md:flex  flex-col gap-2 border-r border-white/10`,
			)}
		>
			<p className="text-white text-2xl font-bold">Messages</p>
			<Input
				placeholder="Search"
				value={search}
				onChange={(e) => setSearch(e.target.value)}
				className="w-full p-2 rounded-md bg-white/10"
			/>
			{/* <input
				type="text"
				placeholder="Search"
				defaultValue={search ?? ""}
				onChange={(e) => setSearch(e.target.value)}
				className="w-full p-2 rounded-md bg-white/10"
			/> */}
			<section className="flex flex-col  max-h-[500px] overflow-y-auto">
				{!isLoading &&
					!isError &&
					contacts.map((contact) => (
						<ContactItem key={contact.id} contact={contact} />
					))}
				{isLoading && <div>Loading...</div>}
				{isError && (
					<div>Error: {String(contactsError ?? "Request failed")}</div>
				)}
				{!isFetchingNextPage && !isLoading && !isError && hasNextPage && (
					<div ref={loadMoreRef}></div>
				)}
			</section>
		</aside>
	);
}
