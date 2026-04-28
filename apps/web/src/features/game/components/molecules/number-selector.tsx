import type React from "react";
import {ChevronPx} from "@/features/game/components/atoms/chevron-px";

interface StepperProps {
	value: number;
	max?: number;
	min?: number;
	onChange: (value: number) => void;
	children: React.ReactNode;
}

export const Stepper: React.FC<StepperProps> = ({
	value,
	onChange,
	max,
	min,
	children,
}) => {
	const increment = () => {
		onChange(Math.min(value + 1, max || Number.POSITIVE_INFINITY));
	};

	const decrement = () => {
		onChange(Math.max(value - 1, min || 0));
	};

	return (
		<div className={"flex items-center justify-center gap-1 font-sans"}>
			<ChevronPx onClick={decrement} className={"w-3"} side={"left"} />
			{children}
			<ChevronPx onClick={increment} className={"w-3"} side={"right"} />
		</div>
	);
};
