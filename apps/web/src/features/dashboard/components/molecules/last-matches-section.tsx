import { Swords } from "lucide-react";
import { useRouter } from "next/navigation";
import { Section } from "@/features/dashboard/components/atoms/section";
import { SectionHeader } from "@/features/dashboard/components/atoms/section-header";
import { EkMatchRows } from "@/features/dashboard/components/molecules/ek-match-rows";
import { FootballMatchRows } from "@/features/dashboard/components/molecules/football-match-rows";
import type { components } from "@/types/api";

type UserFootballGameHistoryRowDto =
	components["schemas"]["UserFootballGameHistoryRowDto"];
type UserExplodingKittensGameHistoryRowDto =
	components["schemas"]["UserExplodingKittensGameHistoryRowDto"];

interface LastMatchesSectionProps {
	matches:
		| (UserFootballGameHistoryRowDto | UserExplodingKittensGameHistoryRowDto)[]
		| undefined;
	myId: number;
	gameSlug: string;
}

export function LastMatchesSection({
	matches,
	myId,
	gameSlug,
}: LastMatchesSectionProps) {
	const router = useRouter();
	const isEk = gameSlug === "exploding-kittens";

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

			<div className="flex flex-col gap-2 h-[200px] overflow-y-scroll overflow-x-hidden scrollbar">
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
			</div>
		</Section>
	);
}
