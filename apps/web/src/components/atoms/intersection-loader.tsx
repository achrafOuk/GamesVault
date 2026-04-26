import { useEffect, useRef } from "react";

export function IntersectionLoader({
	onIntersect,
	hasNextPage,
}: {
	onIntersect: () => void;
	hasNextPage: boolean;
}) {
	const ref = useRef<HTMLDivElement>(null);

	useEffect(() => {
		if (!ref.current || !hasNextPage) return;
		const observer = new IntersectionObserver(
			(entries) => {
				if (entries[0].isIntersecting) {
					onIntersect();
				}
			},
			{ threshold: 0.1 },
		);
		observer.observe(ref.current);
		return () => observer.disconnect();
	}, [onIntersect, hasNextPage]);

	if (!hasNextPage)
		return (
			<div className="p-4 text-center text-muted-foreground text-xs">
				No more matches
			</div>
		);
	return (
		<div ref={ref} className="p-4 text-center text-muted-foreground text-xs">
			Loading more...
		</div>
	);
}
