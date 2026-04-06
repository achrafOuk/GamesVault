"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import GlobalLayout from "@/components/layouts/global-layout";
import Loader from "@/components/loader";
import { LastMatchesSection } from "@/features/dashboard/components/molecules/last-matches-section";
import { Leaderboard } from "@/features/dashboard/components/molecules/leaderboard";
import { LevelSection } from "@/features/dashboard/components/molecules/level-section";
import { FriendsSidebar } from "@/features/dashboard/components/organisms/friends-sidebar";
import { GameCarousel } from "@/features/dashboard/components/organisms/game-carousel";
import { GameStatsPanel } from "@/features/dashboard/components/organisms/game-stats-panel";
import { GAME_KEYS } from "@/features/dashboard/constants";
import { useDashboardData } from "@/features/dashboard/hooks/use-dashboard-data";

export default function Dashboard() {
	const router = useRouter();
	const [selectedGameIndex, setSelectedGameIndex] = useState(0);
	const {
		me,
		isLoading,
		isError,
		gameStats,
		matchHistory,
		friendsList,
		winRate,
		level,
		xpCurrent,
	} = useDashboardData();

	useEffect(() => {
		if (!isLoading && (isError || !me)) router.replace("/");
	}, [isLoading, isError, me, router]);

	if (isLoading || isError || !me) return <Loader />;

	return (
		<GlobalLayout>
			<div className="flex h-full gap-4">
				<div className="flex grow flex-col gap-4">
					<LevelSection level={level} xpCurrent={xpCurrent} />
					<div className="flex gap-4">
						<GameCarousel
							selectedIndex={selectedGameIndex}
							onSelect={setSelectedGameIndex}
						/>
						<GameStatsPanel
							gameKey={GAME_KEYS[selectedGameIndex].key}
							stats={
								gameStats as {
									totalMatches: number;
									wins: number;
									totalGoals: number;
								} | null
							}
							winRate={winRate}
						/>
					</div>
					<Leaderboard />
					<LastMatchesSection matches={matchHistory} myId={me.id} />
				</div>
				<FriendsSidebar friends={friendsList} />
			</div>
		</GlobalLayout>
	);
}
