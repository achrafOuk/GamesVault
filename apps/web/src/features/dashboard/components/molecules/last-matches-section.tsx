import type {
	FetchNextPageOptions,
	InfiniteData,
	InfiniteQueryObserverResult,
} from "@tanstack/react-query";
import { Swords } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { Section } from "@/features/dashboard/components/atoms/section";
import { SectionHeader } from "@/features/dashboard/components/atoms/section-header";
import { EkMatchRows } from "@/features/dashboard/components/molecules/ek-match-rows";
import { FootballMatchRows } from "@/features/dashboard/components/molecules/football-match-rows";
import type { GameTypeQuery } from "@/features/game/constants";
import { useHistory } from "@/features/profile/hooks/use-history";
import type { components } from "@/types/api";

type UserFootballGameHistoryRowDto =
	components["schemas"]["UserFootballGameHistoryRowDto"];
type UserExplodingKittensGameHistoryRowDto =
	components["schemas"]["UserExplodingKittensGameHistoryRowDto"];

interface LastMatchesSectionProps {
	myId: number;
	gameSlug: string;
}

export function LastMatchesSection({
	myId,
	gameSlug,
}: LastMatchesSectionProps) {
	const router = useRouter();
	const { fetchNextPage, isFetchingNextPage, history } = useHistory({
		game: gameSlug as GameTypeQuery,
		userId: myId,
	});
	const observerRef = useInfiniteScroll(fetchNextPage, {
		enabled: !!history,
		isLoading: isFetchingNextPage,
	});
	const isEk = gameSlug === "exploding-kittens";
	const matches = history?.pages.flatMap((page) => page.data) ?? [];

	return (
		<Section>
			<SectionHeader
				icon={Swords}
				title="Last Matches"
				extra={
					<button
						type="button"
						onClick={() => router.push("/game")}
						className="ml-auto text-sm text-white/70 transition-colors hover:text-amber-400"
					>
						View All
					</button>
				}
			/>

			{/* Column headers */}
			<div className="mb-2 flex items-center gap-4 px-5 text-[11px] text-purple-300/60 uppercase tracking-wider">
				<span className="w-20">Result</span>
				<span className="flex-1 text-center">Match</span>
				<span className="w-20 text-center">Score</span>
				<span className="w-16 text-right">Date</span>
			</div>

			<div className="scrollbar flex h-50 flex-col gap-2 overflow-x-hidden overflow-y-scroll">
				{isEk ? (
					<EkMatchRows
						matches={
							matches as UserExplodingKittensGameHistoryRowDto[] | undefined
						}
						myId={myId}
					/>
				) : (
					<FootballMatchRows
						matches={matches as UserFootballGameHistoryRowDto[] | undefined}
						myId={myId}
					/>
				)}
				{/* observable div */}
				<div ref={observerRef}>
					{isFetchingNextPage && (
						<div className="py-2 text-center text-sm text-white/70">
							Loading more matches...
						</div>
					)}
				</div>
				{!isFetchingNextPage && history?.pages.length === 0 && (
					<div className="py-2 text-center text-sm text-white/70">
						No matches found.
					</div>
				)}
			</div>
		</Section>
	);
}

function useInfiniteScroll(
	fetchNextPage: (options?: FetchNextPageOptions) => Promise<
		InfiniteQueryObserverResult<
			InfiniteData<
				{
					data: (
						| components["schemas"]["UserFootballGameHistoryRowDto"]
						| components["schemas"]["UserExplodingKittensGameHistoryRowDto"]
					)[];
					meta: components["schemas"]["PaginationMetaDto"];
				},
				unknown
			>,
			never
		>
	>,
	arg1: { enabled: boolean; isLoading: boolean },
) {
	const { enabled, isLoading } = arg1;
	const targetRef = useRef<HTMLDivElement | null>(null);
	const inFlightRef = useRef(false);

	useEffect(() => {
		const node = targetRef.current;
		if (!node || !enabled) return;

		const observer = new IntersectionObserver(
			(entries) => {
				const first = entries[0];
				if (!first?.isIntersecting) return;
				if (isLoading || inFlightRef.current) return;

				inFlightRef.current = true;
				void fetchNextPage().finally(() => {
					inFlightRef.current = false;
				});
			},
			{
				root: null,
				rootMargin: "120px 0px",
				threshold: 0,
			},
		);

		observer.observe(node);

		return () => {
			observer.disconnect();
		};
	}, [enabled, isLoading, fetchNextPage]);

	return targetRef;
}
