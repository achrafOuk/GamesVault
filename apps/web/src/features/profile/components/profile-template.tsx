"use client";

import { useState } from "react";
import Loader from "@/components/loader";
import type { GameTypeQuery } from "@/features/game/constants";
import { useMe } from "../hooks/use-me";
import { ProfileBody } from "./profile-body";
import { ProfileHeader } from "./profile-header";

interface ProfileTemplateProps {
	userId?: number;
}

export const ProfileTemplate: React.FC<ProfileTemplateProps> = ({ userId }) => {
	const [game, setGame] = useState<GameTypeQuery>("football");
	const { user, userLoading } = useMe();

	if (!user || userLoading) {
		return <Loader />;
	}

	const isOwnProfile = !userId;

	return (
		<div className="mx-auto flex h-full w-full flex-col items-center gap-4 2xl:w-[60%]">
			{/* profile header section */}
			<ProfileHeader userId={userId || user.id} game={game} setGame={setGame} />
			{/* profile body section */}
			<ProfileBody
				userId={userId || user.id}
				game={game}
				isOwnProfile={isOwnProfile}
			/>
		</div>
	);
};
