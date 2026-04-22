"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import GlobalLayout from "@/components/layouts/global-layout";
import Loader from "@/components/loader";
import { LastMatchesSection } from "@/features/dashboard/components/molecules/last-matches-section";
import { LevelSection } from "@/features/dashboard/components/molecules/level-section";
import { FriendsSidebar } from "@/features/dashboard/components/organisms/friends-sidebar";
import { GameCarousel } from "@/features/dashboard/components/organisms/game-carousel";
import { GameStatsPanel } from "@/features/dashboard/components/organisms/game-stats-panel";
import { GAME_KEYS } from "@/features/dashboard/constants";
import { useDashboardData } from "@/features/dashboard/hooks/use-dashboard-data";
import { usePresenceSync } from "@/features/game/hooks/use-presence-sync";
import { $api } from "@/utils/api";

const Sonner = () => {
	const [isDoc, setIsDoc] = useState(false);

	useEffect(() => {
		if (typeof document !== "undefined") setIsDoc(true);
	}, []);

	if (!isDoc) return;

	return createPortal(
		<div className="absolute flex border border-amber-500 bg-black/80 p-2 text-center text-sm text-white">
			<p>Notification text here</p>
		</div>,
		document.body,
	);
};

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
		friendsList,
		winRate,
		level,
		xpInLevel,
		xpForLevel,
		gameSlug,
	} = useDashboardData(selectedGameKey);

	const { statusMap } = usePresenceSync({ enabled: !!me });

	useEffect(() => {
		if (!isLoading && (isError || !me)) router.replace("/");
	}, [isLoading, isError, me, router]);

	const history = $api.useQuery("get", "/games/history/{game}/{userId}", {
		params: {
			path: { game: gameSlug, userId: me?.id ?? 0 },
		},
	});
	console.log(history.data);

	if (isLoading || isError || !me) return <Loader />;

	return (
		<GlobalLayout>
			{/* <Sonner /> */}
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
				<FriendsSidebar friends={friendsList} statusMap={statusMap} />
			</div>
		</GlobalLayout>
	);
}
