// TODO: if players is 4 cannot decrease size less than 4

import {Timer, Users2} from "lucide-react";
import type React from "react";
import {Button} from "@/components/atoms/button";
import {tomorrowSans} from "@/components/organism/header";
import {InviteFriendPopover} from "@/features/game/components/molecules/invite-popover";
import {Stepper} from "@/features/game/components/molecules/number-selector";
import {useGameOptions} from "@/features/game/hooks/use-game-options";

export const GameOptionsSection: React.FC = () => {
	const { size, time, setTime, setSize } = useGameOptions();

	// biome-ignore lint/correctness/noConstantCondition: <explanation>
	// if (true)
	// 	return (
	// 		<div className={"flex items-center justify-center gap-2"}>
	// 			<Loader2 className={"animate-spin"} />
	// 			Searching for available players...
	// 		</div>
	// 	);

	return (
		<div className={"flex flex-col gap-5"}>
			<h2 className={`${tomorrowSans.className} pb-2 uppercase`}>
				Game Options
			</h2>
			<div className={"flex flex-col gap-3"}>
				<div className={"flex flex-col gap-2"}>
					<div className={"flex justify-between"}>
						<p className={"text-sm"}>Team Players</p>
						<p className={"text-sm"}>6/6</p>
					</div>
					<div className={"flex max-w-sm flex-wrap gap-2"}>
						{Array(size)
							.fill("default")
							.map((value, index) => (
								// biome-ignore lint/suspicious/noArrayIndexKey: <explanation>
								<InviteFriendPopover key={index} />
							))}
					</div>
				</div>
				<div className={"flex justify-between text-sm"}>
					<div className={"flex items-center gap-1 font-sans"}>
						<Timer />
						<p>Time</p>
					</div>
					<Stepper value={time} onChange={setTime} min={1} max={5}>
						<p>{`${time}min`}</p>
					</Stepper>
				</div>
				<div className={"flex justify-between text-sm"}>
					<div className={"flex items-center gap-1 font-sans"}>
						<Users2 size={1} />
						<p>Team size</p>
					</div>
					<Stepper value={size} onChange={setSize} min={2} max={5}>
						<p>{`${size}`}</p>
					</Stepper>
				</div>
			</div>
			<Button className={"justify-center rounded-none uppercase"}>Start</Button>
		</div>
	);
};
