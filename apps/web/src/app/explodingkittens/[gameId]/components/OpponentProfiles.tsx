import { cn } from "@/lib/utils";
import {
	type PlayerClient,
} from "@ft_transcendence/shared";

export interface OpponentProfilesProps {
	opponents: PlayerClient[];
}

export function CountDownTimer({ ms }: { ms: number }) {
	const totalSeconds = Math.floor(ms / 1000);
	const minutes = Math.floor(totalSeconds / 60);
	const seconds = totalSeconds % 60;

	return (
		<div>
			{minutes}:{seconds}
		</div>
	);
}

export function OpponentProfiles({ opponents }: OpponentProfilesProps) {
	return (
		<div className="flex gap-x-10 justify-center">
			{opponents.map((opponent: PlayerClient) => (
				<div className="text-center flex flex-col text-2xl" key={opponent.id}>
					<img
						src={opponent.profilePic}
						alt={opponent.name}
						className={cn(`w-[100px] h-[100px] rounded-full border-4 border-[#F8E700CC]`, !opponent.isAlive && "grayscale")}
					/>
					<div className="flex flex-col justify-between items-center">
						<div className="flex flex-row items-center gap-2">
							<div className="">{opponent.name}</div>
							<div className="bg-[#272727]">{opponent.hand_count}</div>
						</div>
						<CountDownTimer ms={opponent.time_limit} />
					</div>
				</div>
			))}
		</div>
	);
}
