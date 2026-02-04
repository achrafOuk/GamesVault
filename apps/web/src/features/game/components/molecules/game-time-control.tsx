import { Timer } from "lucide-react";
import type React from "react";
import { Stepper } from "@/features/game/components/molecules/number-selector";
import { GAME_TIME_LIMITS } from "../../game-options.constants";

interface GameTimeControlProps {
	value: number;
	onChange: (value: number) => void;
}

/**
 * Control for adjusting game time in football matches
 */
export const GameTimeControl: React.FC<GameTimeControlProps> = ({
	value,
	onChange,
}) => {
	return (
		<div className="flex justify-between text-sm">
			<div className="flex items-center gap-1 font-sans">
				<Timer />
				<p>Time</p>
			</div>
			<Stepper
				value={value}
				onChange={onChange}
				min={GAME_TIME_LIMITS.MIN}
				max={GAME_TIME_LIMITS.MAX}
			>
				<p>{`${value}min`}</p>
			</Stepper>
		</div>
	);
};
