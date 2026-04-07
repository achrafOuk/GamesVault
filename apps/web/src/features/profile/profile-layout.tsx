"use client";

import { useState } from "react";
import { ProfileBanner } from "./components/profile-banner";
import { ProfileTabs, type Tab } from "./components/profile-tabs";
import { PersonalInfosTab } from "./components/personal-infos-tab";
import { FriendsTab } from "./components/friends-tab";
import { PlaceholderTab } from "./components/placeholder-tab";
import { useProfileData } from "./hooks/use-profile-data";

export const ProfileLayout = () => {
	const { me, isLoading, isError, level, xpCurrent } = useProfileData();
	const [activeTab, setActiveTab] = useState<Tab>("Personal Infos");

	if (isLoading) {
		return (
			<div className="flex h-[60vh] items-center justify-center">
				<div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
			</div>
		);
	}

	if (isError || !me) {
		return (
			<div className="flex h-[60vh] items-center justify-center">
				<p className="text-muted-foreground text-sm">Failed to load profile.</p>
			</div>
		);
	}

	return (
		<div className="flex w-full flex-col gap-6">
			<ProfileBanner user={me} level={level} xpCurrent={xpCurrent} />
			<ProfileTabs activeTab={activeTab} onTabChange={setActiveTab} />
			<ProfileTabContent activeTab={activeTab} user={me} />
		</div>
	);
};

/* ─── Tab Content Router ─── */

type ProfileTabContentProps = {
	activeTab: Tab;
	user: {
		id: number;
		firstName: string;
		lastName: string;
		email: string;
		nickname: string;
		profilePic?: string;
	};
};

const ProfileTabContent = ({ activeTab, user }: ProfileTabContentProps) => {
	switch (activeTab) {
		case "Personal Infos":
			return <PersonalInfosTab user={user} />;
		case "Friends":
			return <FriendsTab />;
		case "Preferences":
			return <PlaceholderTab label="Preferences" />;
		case "Theme":
			return <PlaceholderTab label="Theme" />;
		case "Security":
			return <PlaceholderTab label="Security" />;
		default:
			return null;
	}
};

