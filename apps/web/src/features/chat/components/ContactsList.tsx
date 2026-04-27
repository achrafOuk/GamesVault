// biome-ignore assist/source/organizeImports: whatever
import { type InfiniteData, useQueryClient } from "@tanstack/react-query";
import { useParams } from "next/navigation";
import { parseAsString, useQueryState } from "nuqs";
import { Input } from "@/components/atoms/input";
import { useDebounce } from "@/hooks/use-debounce";
import { useObservable } from "@/hooks/use-observable";
import { cn } from "@/lib/utils";
import type { components } from "@/types/api";
import { $api } from "@/utils/api";
import {
	type InfiteItemCacheType,
	type Paginated,
	updateInfiniteItemsCache,
} from "@/utils/query-cache-helpers";
import { ContactItem } from "./ContactItem";
import { ContactsListSkeleton } from "./chat-skeletons";
import { useSocketEmit, useSocketEvent } from "@/hooks/use-socket-event";


export function ContactsdsList() {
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
	const { emit } = useSocketEmit("chat");
	emit("chat:subscribe-notification", {});

	useSocketEvent(
		"chat",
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
	const contacts = contactsPage?.pages.flatMap((page) => page.data) || [];

	const loadMoreRef = useObservable({
		hasNextPage,
		fetchNextPage,
		root: null,
		threshold: 0,
	});

	return (
		<aside
			className={cn(
				currentChatId ? "hidden" : "",
				"h-full w-full flex-col gap-2 border-white/10 border-r p-4 md:flex md:w-[30%]",
			)}
		>
			<p className="font-bold text-2xl text-white">Messages</p>
			<Input
				placeholder="Search"
				value={search}
				onChange={(e) => setSearch(e.target.value)}
				className="w-full rounded-md bg-white/10 p-2"
			/>
			<section className="flex max-h-[500px] flex-col overflow-y-auto">
				{!isLoading &&
					!isError &&
					contacts.map((contact) => (
						<ContactItem key={contact.id} contact={contact} />
					))}
				{isLoading && <ContactsListSkeleton />}
				{isError && (
					<div>Error: {String(contactsError ?? "Request failed")}</div>
				)}
				{!isFetchingNextPage && !isLoading && !isError && hasNextPage && (
					<div ref={loadMoreRef} />
				)}
			</section>
		</aside>
	);
}
