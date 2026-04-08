import { Trophy } from "lucide-react";
import { ProfilePicture } from "@/components/atoms/profile-picture";
import { tomorrowSans } from "@/components/organism/header";
import { pixelify } from "../../constants";

interface LeaderboardEntryProps {
	rank: number;
	username: string;
	level: number;
	xp: number;
	profilePicUrl: string;
}

export const LeaderboardEntry: React.FC<LeaderboardEntryProps> = ({
	username,
	level,
	xp,
	profilePicUrl,
	rank,
}) => {
	return (
		<div className="flex items-center gap-4 rounded-sm bg-white/6 p-2 px-3">
			<div className={"text-amber-400 text-xl"}>{rank}</div>
			<ProfilePicture
				src={profilePicUrl}
				width={36}
				height={36}
				className="rounded-sm border border-amber-400"
			/>
			<div className="flex flex-col gap-1">
				<p className="font-semibold text-sm">{username}</p>
				<p className="text-gray-400 text-xs">LVL {level}</p>
			</div>
			<div className="ml-auto flex items-center gap-2">
				<div
					className={`rounded-sm text-green-500/80 text-xs ${tomorrowSans.className}`}
				>
					{`+ ${xp} XP`}
				</div>
			</div>
		</div>
	);
};

const LEADERBOARD_ENTRIES: LeaderboardEntryProps[] = [
	{
		rank: 1,
		username: "PlayerOne",
		level: 15,
		xp: 1200,
		profilePicUrl: "/path/to/profile-pic1.jpg",
	},
	{
		rank: 2,
		username: "PlayerTwo",
		level: 12,
		xp: 900,
		profilePicUrl: "/path/to/profile-pic2.jpg",
	},
	{
		rank: 3,
		username: "PlayerThree",
		level: 10,
		xp: 700,
		profilePicUrl: "/path/to/profile-pic3.jpg",
	},
];

interface LeaderboardProps {
	c?: string;
}

export const Leaderboard: React.FC<LeaderboardProps> = () => {
	return (
		<div
			className={
				"flex flex-col gap-6 rounded-sm border border-white/10 bg-white/5 p-4"
			}
		>
			<div
				className={`flex items-center gap-2 uppercase ${pixelify.className}`}
			>
				<Trophy className="h-5 w-5 text-yellow-400" />
				<h2 className="font-bold text-xl">Leaderboard</h2>
				<div className="ml-auto">
					<select className="dark cursor-pointer rounded-sm border bg-secondary p-2 text-sm text-white outline-none">
						<option
							className="bg-black checked:bg-black active:bg-black"
							value="weekly"
						>
							FIFA13
						</option>
						<option
							className="bg-black checked:bg-black active:bg-black"
							value="monthly"
						>
							Exploading Kittens
						</option>
					</select>
				</div>
			</div>
			<div className="flex flex-col gap-2">
				{/* Placeholder for leaderboard entries */}
				{LEADERBOARD_ENTRIES.map((entry, _index) => (
					<LeaderboardEntry key={entry.rank} {...entry} />
				))}
			</div>
		</div>
	);
};
