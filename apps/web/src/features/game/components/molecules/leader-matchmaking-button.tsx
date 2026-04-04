import { Loader2 } from "lucide-react";
import type React from "react";
import { Button } from "@/components/atoms/button";
import { cn } from "@/lib/utils";
import { useTeamValidation } from "../../hooks/use-team-validation";

interface LeaderMatchmakingButtonProps {
	isSearching: boolean;
	onToggle: () => void;
}

/**
 * Button for team leader to start/cancel matchmaking
 * Disabled when not enough players are ready
 */
export const LeaderMatchmakingButton: React.FC<
	LeaderMatchmakingButtonProps
> = ({ isSearching, onToggle }) => {
	const TeamValidation = useTeamValidation();

	if (TeamValidation instanceof Error) {
		return <div className="text-red-500 text-sm">Failed to load team data</div>;
	}

	const { isValidTeam, reason } = TeamValidation;

	return (
		<Button
			onClick={onToggle}
			disabled={!isValidTeam || isSearching}
			className={cn(
				"justify-center rounded-none uppercase",
				isSearching && "opacity-70",
			)}
			aria-label={isSearching ? "Cancel matchmaking" : "Start matchmaking"}
			title={
				!isValidTeam
					? reason
					: isSearching
						? "Cancel matchmaking"
						: "Start matchmaking"
			}
		>
			{isSearching && <Loader2 className="animate-spin" />}
			{isSearching ? "Cancel" : "Start"}
		</Button>
	);
};
