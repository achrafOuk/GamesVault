"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import GlobalLayout from "@/components/layouts/global-layout";
import Loader from "@/components/loader";
import { LastMatchesSection } from "@/features/dashboard/components/molecules/last-matches-section";
import { LevelSection } from "@/features/dashboard/components/molecules/level-section";
import { GameCarousel } from "@/features/dashboard/components/organisms/game-carousel";
import { GameStatsPanel } from "@/features/dashboard/components/organisms/game-stats-panel";
import { GAME_KEYS } from "@/features/dashboard/constants";
import { useDashboardData } from "@/features/dashboard/hooks/use-dashboard-data";

export default function Dashboard() {
	const router = useRouter();
	const [selectedGameIndex, setSelectedGameIndex] = useState(0);
	const selectedGameKey = GAME_KEYS[selectedGameIndex].key;
	const {
		me,
		isLoading,
		isError,
		stats,
		matchHistory,
		winRate,
		level,
		xpInLevel,
		xpForLevel,
		gameSlug,
	} = useDashboardData(selectedGameKey);

	useEffect(() => {
		if (!isLoading && (isError || !me)) router.replace("/");
	}, [isLoading, isError, me, router]);

	if (isLoading || isError || !me) return <Loader />;

	return (
		<GlobalLayout>
			<div className="flex h-full gap-4">
				<div className="flex grow flex-col gap-4">
					<LevelSection
						level={level}
						xpInLevel={xpInLevel}
						xpForLevel={xpForLevel}
					/>
					<div className="flex gap-4">
						<GameCarousel
							selectedIndex={selectedGameIndex}
							onSelect={setSelectedGameIndex}
						/>
						<GameStatsPanel
							gameKey={selectedGameKey}
							stats={stats}
							winRate={winRate}
						/>
					</div>
					<LastMatchesSection
						matches={matchHistory}
						myId={me.id}
						gameSlug={gameSlug}
					/>
				</div>
			</div>
		</GlobalLayout>
	);
}
