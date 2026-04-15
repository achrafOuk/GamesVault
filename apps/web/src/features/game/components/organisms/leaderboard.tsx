import { Trophy } from "lucide-react";
import { ProfilePicture } from "@/components/atoms/profile-picture";
import { pixelify, tomorrowSans } from "@/components/organism/header";
import type { LeaderboardEntry } from "../../types";

interface LeaderboardEntryProps {
	data: LeaderboardEntry;
}

export const LeaderboardEntryComponent: React.FC<LeaderboardEntryProps> = ({
	data,
}) => {
	return (
		<div className="flex items-center gap-4 rounded-sm bg-white/6 p-2 px-3">
			<div className={"text-amber-400 text-xl"}>{data.position}</div>
			<ProfilePicture
				src={data.profilePic}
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
					{`${data.xp} XP`}
				</div>
			</div>
		</div>
	);
};

interface LeaderboardProps {
	data?: LeaderboardEntry[];
}

export const Leaderboard: React.FC<LeaderboardProps> = ({ data }) => {
	return (
		<div
			className={
				"flex w-[30%] flex-col gap-6 rounded-sm border border-white/10 bg-secondary p-4"
			}
		>
			<div
				className={`flex items-center gap-2 uppercase ${pixelify.className}`}
			>
				<Trophy className="h-5 w-5 text-yellow-400" />
				<h2 className="font-bold text-xl">Leaderboard</h2>
				<div className="ml-auto">
					<select className="dark cursor-pointer rounded-sm border bg-secondary p-2 text-sm text-white outline-none">
						<option value="weekly">FIFA13</option>
						<option value="monthly">Exploading Kittens</option>
					</select>
				</div>
			</div>
			<div className="flex flex-col gap-2">
				{/* Placeholder for leaderboard entries */}
				{data?.map((entry, _index) => (
					<LeaderboardEntryComponent key={entry.position} data={entry} />
				))}
			</div>
		</div>
	);
};
