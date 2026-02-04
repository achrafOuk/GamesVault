import { Loader2 } from "lucide-react";
import type React from "react";
import { Button } from "@/components/atoms/button";
import { cn } from "@/lib/utils";

interface LeaderMatchmakingButtonProps {
	isSearching: boolean;
	readyCount: number;
	requiredCount: number;
	onToggle: () => void;
}

/**
 * Button for team leader to start/cancel matchmaking
 * Disabled when not enough players are ready
 */
export const LeaderMatchmakingButton: React.FC<
	LeaderMatchmakingButtonProps
> = ({ isSearching, readyCount, requiredCount, onToggle }) => {
	// Leader can start when at least (requiredCount - 1) players are ready
	// This accounts for the leader themselves
	const canStart = readyCount >= requiredCount - 1;

	return (
		<Button
			onClick={onToggle}
			disabled={!canStart}
			className={cn(
				"justify-center rounded-none uppercase",
				isSearching && "opacity-70",
			)}
			aria-label={isSearching ? "Cancel matchmaking" : "Start matchmaking"}
			title={
				!canStart
					? `${requiredCount - readyCount} more players need to be ready`
					: undefined
			}
		>
			{isSearching && <Loader2 className="animate-spin" />}
			{isSearching ? "Cancel" : "Start"}
		</Button>
	);
};
