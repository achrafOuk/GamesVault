import { Check, Crown, Minus } from "lucide-react";
import type React from "react";

interface PlayerStatusBadgeProps {
	isLeader: boolean;
	status?: "ready" | "not-ready";
}

export const PlayerStatusBadge: React.FC<PlayerStatusBadgeProps> = ({
	isLeader,
	status,
}) => {
	if (isLeader) {
		return (
			<Crown
				size={20}
				className="fill-amber-400 text-transparent"
				aria-label="Team leader"
			/>
		);
	}

	if (status === "ready") {
		return <Check size={20} className="text-green-400" aria-label="Ready" />;
	}

	return <Minus size={20} aria-label="Not ready" />;
};
