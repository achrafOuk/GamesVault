"use client";

import { useState } from "react";
import GlobalLayout from "@/components/layouts/global-layout";
import Loader from "@/components/loader";
import { LastMatchesSection } from "@/features/dashboard/components/molecules/last-matches-section";
import { LevelSection } from "@/features/dashboard/components/molecules/level-section";
import { GameCarousel } from "@/features/dashboard/components/organisms/game-carousel";
import { GameStatsPanel } from "@/features/dashboard/components/organisms/game-stats-panel";
import { GAME_KEYS } from "@/features/dashboard/constants";
import { useDashboardData } from "@/features/dashboard/hooks/use-dashboard-data";
import { Leaderboard } from "@/features/game/components/organisms/leaderboard";
import type { GameTypeQuery } from "@/features/game/constants";

export default function Dashboard() {
	const [selectedGameIndex, setSelectedGameIndex] = useState(0);
	const selectedGameKey = GAME_KEYS[selectedGameIndex].key;
	const {
		me,
		isLoading,
		isError,
		stats,
		winRate,
		level,
		xpInLevel,
		xpForLevel,
		gameSlug,
	} = useDashboardData(selectedGameKey);

	if (isLoading || isError || !me) return <Loader />;

	return (
		<GlobalLayout>
			<div className="flex grow flex-col gap-4 pb-10">
				<LevelSection
					level={level}
					xpInLevel={xpInLevel}
					xpForLevel={xpForLevel}
				/>
				<div className="flex gap-4 max-md:flex-col">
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
				<LastMatchesSection myId={me.id} gameSlug={gameSlug} />
				<Leaderboard game={selectedGameKey as GameTypeQuery} />
			</div>
		</GlobalLayout>
	);
}
