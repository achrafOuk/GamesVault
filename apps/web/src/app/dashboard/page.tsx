"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import GlobalLayout from "@/components/layouts/global-layout";
import Loader from "@/components/loader";
import { GAME_KEYS } from "@/features/dashboard/constants";
import { useDashboardData } from "@/features/dashboard/hooks/use-dashboard-data";
import { LevelSection } from "@/features/dashboard/components/molecules/level-section";
import { LastMatchesSection } from "@/features/dashboard/components/molecules/last-matches-section";
import { GameCarousel } from "@/features/dashboard/components/organisms/game-carousel";
import { GameStatsPanel } from "@/features/dashboard/components/organisms/game-stats-panel";
import { FriendsSidebar } from "@/features/dashboard/components/organisms/friends-sidebar";
import { usePresenceSync } from "@/features/game/hooks/use-presence-sync";

export default function Dashboard() {
	const router = useRouter();
	const [selectedGameIndex, setSelectedGameIndex] = useState(0);
	const { me, isLoading, isError, gameStats, matchHistory, friendsList, winRate, level, xpCurrent } =
		useDashboardData();

	const { statusMap } = usePresenceSync({ enabled: !!me });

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
						<GameCarousel selectedIndex={selectedGameIndex} onSelect={setSelectedGameIndex} />
						<GameStatsPanel
							gameKey={GAME_KEYS[selectedGameIndex].key}
							stats={gameStats as { totalMatches: number; wins: number; totalGoals: number } | null}
							winRate={winRate}
						/>
					</div>
					<LastMatchesSection matches={matchHistory} myId={me.id} />
				</div>
				<FriendsSidebar friends={friendsList} statusMap={statusMap} />
			</div>
		</GlobalLayout>
	);
}
