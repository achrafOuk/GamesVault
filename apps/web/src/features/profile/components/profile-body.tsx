"use client";

import { useState } from "react";
import { Tabs } from "@/components/atoms/tabs";
import type { GameTypeQuery } from "@/features/game/constants";
import { AchievementsTab } from "./achievements-tab";
import { FriendsTab } from "./friends-tab";
import { HistoryTab } from "./history-tab";
import { InfosTab } from "./infos-tab";
import { SettingsTab } from "./settings-tab";

export interface ProfileBodyProps {
	game: GameTypeQuery;
	isOwnProfile: boolean;
	userId: number;
}

export const ProfileBody: React.FC<ProfileBodyProps> = ({
	game,
	isOwnProfile,
	userId,
}) => {
	const [activeTab, setActiveTab] = useState(
		isOwnProfile ? "infos" : "history",
	);
	return (
		<div className="flex w-full grow flex-col gap-8 rounded-sm border bg-secondary p-4">
			{/* profile tabs */}
			<Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
				<Tabs.List className="flex h-auto justify-start gap-2 overflow-x-auto bg-transparent p-0 font-light text-sm text-white">
					{isOwnProfile && (
						<>
							<Tabs.Trigger
								value="infos"
								className="rounded-none bg-transparent px-2 py-1 data-[state=active]:border-white/80 data-[state=active]:border-b-2"
							>
								Infos
							</Tabs.Trigger>
							<Tabs.Trigger
								value="friends"
								className="rounded-none bg-transparent px-2 py-1 data-[state=active]:border-white/80 data-[state=active]:border-b-2"
							>
								Friends
							</Tabs.Trigger>
						</>
					)}
					<Tabs.Trigger
						value="achievements"
						className="rounded-none bg-transparent px-2 py-1 data-[state=active]:border-white/80 data-[state=active]:border-b-2"
					>
						Achievements
					</Tabs.Trigger>
					<Tabs.Trigger
						value="history"
						className="rounded-none bg-transparent px-2 py-1 data-[state=active]:border-white/80 data-[state=active]:border-b-2"
					>
						History
					</Tabs.Trigger>
					{isOwnProfile && (
						<Tabs.Trigger
							value="settings"
							className="rounded-none bg-transparent px-2 py-1 data-[state=active]:border-white/80 data-[state=active]:border-b-2"
						>
							Settings
						</Tabs.Trigger>
					)}
				</Tabs.List>

				{isOwnProfile && (
					<>
						<Tabs.Content value="infos">
							<InfosTab userId={userId}/>
						</Tabs.Content>
						<Tabs.Content value="friends">
							<FriendsTab c={""} />
						</Tabs.Content>
					</>
				)}

				<Tabs.Content value="history">
					<HistoryTab userId={userId} game={game} />
				</Tabs.Content>
				<Tabs.Content value="achievements">
					<AchievementsTab userId={userId} />
				</Tabs.Content>

				{isOwnProfile && (
					<Tabs.Content value="settings">
						<SettingsTab />
					</Tabs.Content>
				)}
			</Tabs>
		</div>
	);
};
