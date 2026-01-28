import type { QueryClient } from "@tanstack/react-query";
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
) {
	queryClient.setQueryData<T[]>(queryKey, (old) => {
		if (!old) return [item];
		return [...old, item];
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
