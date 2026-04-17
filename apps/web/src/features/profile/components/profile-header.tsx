import { Trophy } from "lucide-react";
import { ProfilePicture } from "@/components/atoms/profile-picture";
import type { User } from "@/features/dashboard/types";
import { PROFILE_IMG_PLACEHOLDER } from "@/features/game/constants";
import { cn } from "@/lib/utils";
import type { GameProfile } from "../types";

export interface ProfileHeaderProps {
	user: User;
	game_profile: GameProfile;
}

export const ProfileHeader = ({ user, game_profile }: ProfileHeaderProps) => {
	const levelProgress = (game_profile.xp / game_profile.xpToNextLevel) * 100;
	const widthPercentage = `w-[${levelProgress}%]`;

	return (
		<div className="relative w-full overflow-hidden rounded-sm border">
			<div className="h-[120px] bg-blue-300 p-2" />

			<div className="relative grid grid-cols-2 justify-between gap-2 gap-y-4 bg-secondary p-5 pt-12">
				<div className="-translate-y-1/2 absolute top-0 left-4 transform rounded-full border-4 border-secondary">
					<ProfilePicture
						src={PROFILE_IMG_PLACEHOLDER}
						height={64}
						width={64}
						alt="Profile Picture"
					/>
				</div>
				<div>
					<h2 className="text-lg">
						{`${user.firstName} ${user.lastName}`}
						<span className="ml-2 text-amber-500 text-sm">
							{`[ ${user.nickname} ]`}
						</span>
					</h2>
					<p className="text-muted-foreground text-sm">{user.email}</p>
				</div>
				<div className="flex flex-col gap-2">
					<div className="flex justify-between">
						<p className="text-muted-foreground text-sm">{`Level ${game_profile.level}`}</p>
						<p className="font-medium text-amber-500 text-sm">{`${game_profile.xp} XP`}</p>
					</div>
					<div className="h-1.5 bg-white/60">
						<div className={cn("h-1.5 bg-primary", widthPercentage)} />
					</div>
				</div>
				<div className="flex flex-col gap-2">
					<h3 className="flex items-center gap-2 text-sm">
						<Trophy className="text-amber-400" /> Achievements
					</h3>
					<div className="flex items-center gap-2">
						<div className="h-6 w-6 bg-gray-300" />
						<div className="h-6 w-6 bg-gray-300" />
						<div className="h-6 w-6 bg-gray-300" />
					</div>
				</div>
			</div>
		</div>
	);
};
