import { ProfilePicture } from "@/components/atoms/profile-picture";
import { tomorrowSans } from "@/components/organism/header";
import { cn } from "@/lib/utils";
import { useDashboardData } from "../../hooks/use-dashboard-data";
import type { LeaderBoardEntry } from "../../types";

interface LeaderboardEntryProps {
	data: LeaderBoardEntry;
}

export const LeaderboardEntry: React.FC<LeaderboardEntryProps> = ({ data }) => {
	const { me } = useDashboardData();

	const isMe = me?.id === data.id;

	return (
		<div
			className={cn(
				"flex items-center gap-4 rounded-sm bg-white/6 p-2 px-3",
				isMe && "border border-amber-400",
			)}
		>
			<div className={"text-amber-400 text-xl"}>{data.position}</div>
			<ProfilePicture
				src={""}
				width={36}
				height={36}
				className="rounded-sm border border-amber-400"
			/>
			<div className="flex flex-col gap-1">
				<p className="font-semibold text-sm">{data.nickname}</p>
				<p className="text-gray-400 text-xs">LVL {data.level}</p>
			</div>
			<div className="ml-auto flex items-center gap-2">
				<div
					className={`rounded-sm text-green-500/80 text-xs ${tomorrowSans.className}`}
				>
					{`+ ${data.xp} XP`}
				</div>
			</div>
		</div>
	);
};
