import { Users2 } from "lucide-react";
import type React from "react";
import { Stepper } from "@/features/game/components/molecules/number-selector";
import { TEAM_SIZE_LIMITS } from "../../game-options.constants";

interface TeamSizeControlProps {
	value: number;
	onChange: (value: number) => void;
}

/**
 * Control for adjusting team size
 */
export const TeamSizeControl: React.FC<TeamSizeControlProps> = ({
	value,
	onChange,
}) => {
	return (
		<div className="flex justify-between text-sm">
			<div className="flex items-center gap-1 font-sans">
				<Users2 size={20} />
				<p>Team size</p>
			</div>
			<Stepper
				value={value}
				onChange={onChange}
				min={TEAM_SIZE_LIMITS.MIN}
				max={TEAM_SIZE_LIMITS.MAX}
			>
				<p>{`${value}`}</p>
			</Stepper>
		</div>
	);
};
