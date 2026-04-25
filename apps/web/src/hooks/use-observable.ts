import { useEffect, useRef } from "react";

interface UseObservableParams {
	hasNextPage: boolean;
	fetchNextPage: () => void | Promise<any>;
	root?: Element | null;
	rootMargin?: string;
	threshold?: number | number[];
}

export const useObservable = ({
	hasNextPage,
	fetchNextPage,
	root = null,
	rootMargin = "0px",
	threshold = 0,
}: UseObservableParams) => {
	const loadMoreRef = useRef<HTMLDivElement | null>(null);

	useEffect(() => {
		if (!loadMoreRef.current) return;

		const observer = new IntersectionObserver(
			(entries) => {
				console.log("observe next");
				if (entries[0]?.isIntersecting && hasNextPage) {
					console.log("has next");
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
