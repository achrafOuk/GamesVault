"use client";

import { useQuery } from "@tanstack/react-query";
import { Trophy } from "lucide-react";
import { useState } from "react";
import { Tabs } from "@/components/atoms/tabs";
import { $api } from "@/utils/api";
import { useMe } from "../hooks/use-me";
import { FriendsTab } from "./friends-tab";
import { InfosTab } from "./infos-tab";

export interface ProfileBodyProps {
	c?: any;
}

export const ProfileBody = ({ c }: ProfileBodyProps) => {
	const [activeTab, setActiveTab] = useState("infos");

	return (
		<div className="flex w-full grow flex-col gap-8 rounded-sm border bg-secondary p-4">
			{/* profile tabs */}
			<Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
				<Tabs.List className="flex h-auto justify-start gap-2 bg-transparent p-0 font-light text-sm text-white">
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
					<Tabs.Trigger
						value="settings"
						className="rounded-none bg-transparent px-2 py-1 data-[state=active]:border-white/80 data-[state=active]:border-b-2"
					>
						Settings
					</Tabs.Trigger>
				</Tabs.List>

				<Tabs.Content value="infos">
					<InfosTab c={""} />
				</Tabs.Content>
				<Tabs.Content value="friends">
					<FriendsTab c={c} />
				</Tabs.Content>
				<Tabs.Content value="history">
					<div>History Content</div>
				</Tabs.Content>
				<Tabs.Content value="achievements">
					<AchievementsTab />
				</Tabs.Content>
				<Tabs.Content value="settings">
					<div>Settings Content</div>
				</Tabs.Content>
			</Tabs>
		</div>
	);
};

const useAchievements = () => {
	const { user } = useMe();
	const achievementsQueryOptions = $api.queryOptions(
		"get",
		"/achievements/user/{id}",
		{
			params: {
				path: { id: user?.id || 0 },
			},
		},
	);

	const achievementsQuery = useQuery({
		...achievementsQueryOptions,
		enabled: !!user?.id,
	});

	return {
		achievements: achievementsQuery.data,
		achievementsLoading: achievementsQuery.isLoading,
	};
};

const AchievementsTab = () => {
	const { achievements, achievementsLoading } = useAchievements();

	if (achievementsLoading) {
		return <div>Loading achievements...</div>;
	}

	return (
		<div className="flex flex-col gap-4 pt-4">
			<h3 className="flex items-center gap-2 font-bold uppercase">
				<Trophy className="text-amber-400" /> Achievements
			</h3>
			<div className="grid grid-cols-1 gap-2 sm:grid-cols-2 md:grid-cols-3">
				{achievements?.map((achievement) => (
					<div
						className="flex min-w-40 gap-4 rounded-none border border-amber-500/20 bg-white/5 p-2 backdrop-blur-md"
						key={achievement.id}
					>
						<div className="flex h-16 w-16 shrink-0 items-center justify-center bg-amber-500/10">
							<Trophy className="h-8 w-8 text-amber-500" />
						</div>
						<div className="flex w-full flex-col gap-1">
							<p className="font-medium text-sm">{achievement.name}</p>
							<p className="text-muted-foreground text-xs">
								{achievement.details}
							</p>
							<div className="mt-auto w-full overflow-hidden rounded-full bg-gray-300/20">
								<div
									className="h-1.5 bg-amber-400 transition-all"
									style={{
										width: `${(achievement.counter / achievement.condition) * 100}%`,
									}}
								/>
							</div>
						</div>
					</div>
				))}
			</div>
		</div>
	);
};
