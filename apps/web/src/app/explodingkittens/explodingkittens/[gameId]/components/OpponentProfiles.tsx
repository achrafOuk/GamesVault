import {
	type ExplodingkittensGameClient,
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
	const test_opponents = [];
	// TODO: remove this
	for (let i = 0; i < 4; i++) {
		test_opponents.push({
			...opponents[0],
			profilePic:
				"	http://localhost:3001/_next/image?url=%2Fheader%2Fprofile%20default%20header.jpg&w=96&q=75",
		});
	}

	return (
		<div className="flex gap-x-10 justify-center">
			{test_opponents.map((opponent: PlayerClient, index: number) => (
				<div className="text-center flex flex-col text-2xl" key={index}>
					<img
						src={opponent.profilePic}
						alt={opponent.name}
						className="w-[100px] h-[100px] rounded-full border-4 border-[#F8E700CC]"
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
