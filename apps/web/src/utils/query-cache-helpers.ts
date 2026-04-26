import type { InfiniteData, QueryClient } from "@tanstack/react-query";
/**
 * Utility functions for updating React Query cache
 */
/**
 * Update a specific item in a list cache by ID
 */
export function updateListItem<T extends { id: number }>(
	queryClient: QueryClient,
	queryKey: readonly unknown[],
	itemId: number,
	updater: (item: T) => T,
) {
	queryClient.setQueryData<T[]>(queryKey, (old) => {
		if (!old) return old;
		return old.map((item) => (item.id === itemId ? updater(item) : item));
	});
}
/**
 * Update multiple items in a list cache by IDs
 */
export function updateListItems<T extends { id: number }>(
	queryClient: QueryClient,
	queryKey: readonly unknown[],
	itemIds: number[],
	updater: (item: T) => T,
) {
	queryClient.setQueryData<T[]>(queryKey, (old) => {
		if (!old) return old;
		const idsSet = new Set(itemIds);
		return old.map((item) => (idsSet.has(item.id) ? updater(item) : item));
	});
}
/**
 * Add an item to a list cache
 */
export function addListItem<T>(
	queryClient: QueryClient,
	queryKey: readonly unknown[],
	item: T,
	position: "top" | "bottom" = "bottom",
) {
	queryClient.setQueryData<T[]>(queryKey, (old) => {
		if (!old) return [item];
		const result = position === "bottom" ? [...old, item] : [item, ...old];
		return result;
	});
}
/**
 * Remove an item from a list cache by ID
 */
export function removeListItem<T extends { id: number }>(
	queryClient: QueryClient,
	queryKey: readonly unknown[],
	itemId: number,
) {
	queryClient.setQueryData<T[]>(queryKey, (old) => {
		if (!old) return old;
		return old.filter((item) => item.id !== itemId);
	});
}
/**
 * Update a single item cache
 */
export function updateItem<T>(
	queryClient: QueryClient,
	queryKey: readonly unknown[],
	updater: (item: T | undefined) => T,
) {
	queryClient.setQueryData<T>(queryKey, (old) => updater(old));
}

export interface Paginated<T> {
	data: T[];
	meta: {
		total: number;
		page: number;
		limit: number;
		totalPages: number;
	};
}

export type InfiteItemCacheType<T> =
	| {
			queryClient: QueryClient;
			queryKey: readonly unknown[];
			oldData: InfiniteData<Paginated<T>>;
			// new item to add
			item: T;
			index: "first" | "last";
			limit: number;
	  }
	| {
			queryClient: QueryClient;
			queryKey: readonly unknown[];
			oldData: InfiniteData<Paginated<T>>;
			item: T;
			index: "first" | "last";
			limit: number;
			compare: (a1: T, a2: T) => boolean;
			oldItem: T;
	  };

export function updateInfiniteItemsCache<T>(data: InfiteItemCacheType<T>) {
	// flatten pages
	let items = data.oldData.pages.reduce<T[]>((acc, page) => {
		return acc.concat(page.data);
	}, []);

	if ("compare" in data) {
		items = items.filter((item: T) => data.compare(item, data.oldItem));
	}

	// insert item
	items =
		data.index === "first" ? [data.item, ...items] : [...items, data.item];
	const total = items.length;
	const totalPages = Math.ceil(total / data.limit);
	const newPages: Paginated<T>[] = [];

	for (let page = 0; page < totalPages; page++) {
		const start = page * data.limit;
		const end = (page + 1) * data.limit;

		newPages.push({
			data: items.slice(start, end),
			meta: {
				total,
				page: page + 1,
				limit: data.limit,
				totalPages,
			},
		} satisfies Paginated<T>);
	}

	// IMPORTANT: correct infinite query shape
	const newData: InfiniteData<Paginated<T>> = {
		pages: newPages,
		pageParams: data.oldData.pageParams,
	};

	data.queryClient.setQueryData<InfiniteData<Paginated<T>>>(
		data.queryKey,
		newData,
	);
}
