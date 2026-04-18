"use client";

import { useState } from "react";
import { Tabs } from "@/components/atoms/tabs";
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
				<Tabs.Content value="settings">
					<div>Settings Content</div>
				</Tabs.Content>
			</Tabs>
		</div>
	);
};
