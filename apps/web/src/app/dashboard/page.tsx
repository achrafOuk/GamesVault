"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import GlobalLayout from "@/components/layouts/global-layout";
import Loader from "@/components/loader";
import { LastMatchesSection } from "@/features/dashboard/components/molecules/last-matches-section";
import { Leaderboard } from "@/features/dashboard/components/molecules/leaderboard";
import { LevelSection } from "@/features/dashboard/components/molecules/level-section";
import { FriendsSidebar } from "@/features/dashboard/components/organisms/friends-sidebar";
import { GameCarousel } from "@/features/dashboard/components/organisms/game-carousel";
import { GameStatsPanel } from "@/features/dashboard/components/organisms/game-stats-panel";
import { useDashboardData } from "@/features/dashboard/hooks/use-dashboard-data";

export default function Dashboard() {
	const router = useRouter();
	const {
		me,
		isLoading,
		isError,
		gameStats,
		matchHistory,
		friendsList,
		gameProfile,
		gameProfileLoading,
		game,
		leaderBoardQuery,
		setGame,
	} = useDashboardData();

	useEffect(() => {
		if (!isLoading && (isError || !me)) router.replace("/");
	}, [isLoading, isError, me, router]);

	if (isLoading || isError || !me) return <Loader />;

	return (
		<GlobalLayout>
			<div className="flex h-full gap-4">
				<div className="flex grow flex-col gap-4">
					{(!gameProfile?.level ||  !gameProfile?.xp) ? (
						<Loader />
					) : (
						<LevelSection gameProfile={gameProfile} />
					)}
					<div className="flex gap-4">
						<GameCarousel
						selectedGame={game}
						onGameSelect={setGame}
						/>
						<GameStatsPanel
						game={game}
							stats={
								gameStats
							}
						/>
					</div>
					<Leaderboard
						data={leaderBoardQuery.data}
						isLoading={leaderBoardQuery.isLoading}
						game={game}
						onChangeGame={setGame}
					/>
					<LastMatchesSection matches={matchHistory} myId={me.id} />
				</div>
				{friendsList && <FriendsSidebar friends={friendsList} />}
			</div>
		</GlobalLayout>
	);
}
