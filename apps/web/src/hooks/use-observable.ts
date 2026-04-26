import { useEffect, useRef } from "react";

interface UseObservableParams<T> {
	hasNextPage: boolean;
	fetchNextPage: () => Promise<T>;
	root?: Element | null;
	rootMargin?: string;
	threshold?: number | number[];
}

export const useObservable = <T>({
	hasNextPage,
	fetchNextPage,
	root = null,
	rootMargin = "0px",
	threshold = 0,
}: UseObservableParams<T>) => {
	const loadMoreRef = useRef<HTMLDivElement | null>(null);

	useEffect(() => {
		if (!loadMoreRef.current) return;

		const observer = new IntersectionObserver(
			(entries) => {
				console.log("observe next");
				if (entries[0]?.isIntersecting && hasNextPage) {
					fetchNextPage();
				}
			},
			{ root, rootMargin, threshold },
		);

		observer.observe(loadMoreRef.current);

		// Cleanup observer on unmount
		return () => observer.disconnect();
	}, [fetchNextPage, hasNextPage, root, rootMargin, threshold]);

	return loadMoreRef;
};
