"use client";

import Loader from "@/components/loader";
import { useGameProfile } from "../hooks/use-game-profile";
import { useMe } from "../hooks/use-me";
import { ProfileBody } from "./profile-body";
import { ProfileHeader } from "./profile-header";

export const ProfileTemplate = () => {
	const { user, userLoading, userError } = useMe();
	const { gameProfile, gameProfileLoading, gameProfileError } = useGameProfile(
		"football",
		user ?  user.id : null,
	);
	if (userLoading || gameProfileLoading) return <Loader />;
	if (userError || gameProfileError || !user || !gameProfile)
		return (
			<div>
				<p className="text-red-500">Unexpected Error</p>
			</div>
		);

	return (
		<div className="mx-auto flex h-full w-full flex-col items-center gap-4 2xl:w-[60%]">
			{/* profile header section */}
			<ProfileHeader user={user} game_profile={gameProfile} />
			{/* profile body section */}
			<ProfileBody />
		</div>
	);
};
