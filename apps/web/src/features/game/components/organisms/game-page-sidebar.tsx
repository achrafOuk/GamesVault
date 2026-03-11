import { CirclePercent, Trophy } from "lucide-react";
import Image from "next/image";
import { tomorrowSans } from "@/components/organism/header";
import { ChevronPx } from "@/features/game/components/atoms/chevron-px";
import { PROFILE_IMG_PLACEHOLDER } from "@/features/game/constants";
import type { GameStats, User } from "@/features/game/types";

interface GamePageSidebarProps {
	me: User;
	gameStats: GameStats | null;
}

export const GamePageSidebar = ({ me, gameStats }: GamePageSidebarProps) => {
	const goalsRatio = gameStats?.totalMatches
		? Math.round((gameStats.totalGoals / gameStats.totalMatches) * 100)
		: 0;

	return (
		<div className="flex h-full w-1/3 flex-col gap-2 border-2 border-primary p-2 max-lg:hidden">
			<div className="flex justify-center gap-2 bg-amber-400 p-2 font-semibold text-black uppercase">
				<p className="text-xl">Game Profile</p>
			</div>
			<div className="flex gap-2 border border-amber-400 p-2">
				<Image
					src={me.profilePic || PROFILE_IMG_PLACEHOLDER}
					width={80}
					height={80}
					alt="my profile image"
				/>
				<div className="flex flex-col justify-between">
					<p className="text-xl">{me.firstName}</p>
					<p className="text-amber-400 text-sm">{me.lastName}</p>
					<p className={`${tomorrowSans.className} text-primary text-xs`}>
						lvl 54
					</p>
				</div>
				<div className="ml-auto flex h-full">
					<ChevronPx side="right" />
				</div>
			</div>
			<div className="flex justify-center gap-2 bg-amber-400 p-2 font-semibold text-black uppercase">
				<p className="text-xl">Analytics</p>
			</div>
			<div className={`flex gap-2 ${tomorrowSans.className}`}>
				<div className="flex items-center gap-1 bg-amber-500/80 p-2">
					<Trophy />
					<p>{`${gameStats?.mvpCount || 0} MVP`}</p>
				</div>
				<div className="flex items-center gap-1 bg-green-500/80 p-2">
					<p>{`${gameStats?.totalGoals || 0} GOALS`}</p>
				</div>
				<div className="flex items-center gap-1 bg-purple-500/80 p-2">
					<CirclePercent />
					<p>{`${goalsRatio}%`}</p>
				</div>
			</div>
			<div className="flex justify-center gap-2 bg-amber-400 p-2 font-semibold text-black uppercase">
				<p className="text-xl">Closest Friends</p>
			</div>
			<div className={`flex gap-1 ${tomorrowSans.className}`}>
				<div className="flex flex-col gap-1">
					<div className="h-28 w-28 bg-emerald-400" />
					<p className="text-sm">Jojo Sans</p>
					<div className="flex justify-center bg-primary p-2 text-sm">
						5 Matchs
					</div>
				</div>
			</div>
			<div className="flex justify-center gap-2 bg-amber-400 p-2 font-semibold text-black uppercase">
				<p className="text-xl">Latest Results</p>
			</div>
			<div className="flex flex-col">
				<div className="flex items-center justify-center gap-2 border border-primary p-2">
					<p>jojo</p>
					<div className="h-10 w-10 bg-red-300" />
					<p>3</p>
					<p>:</p>
					<p>3</p>
					<div className="h-10 w-10 bg-green-300" />
					<p>jojo</p>
				</div>
			</div>
		</div>
	);
};
