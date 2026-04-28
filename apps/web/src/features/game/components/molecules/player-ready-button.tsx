import { Check, Loader2, X } from "lucide-react";
import type React from "react";
import { Button } from "@/components/atoms/button";
import { cn } from "@/lib/utils";

interface PlayerReadyButtonProps {
	isReady: boolean;
	isSearching: boolean;
	disabled?: boolean;
	onToggle: () => void;
}

/**
 * Button for team members to mark themselves as ready/not ready for a match
 */
export const PlayerReadyButton: React.FC<PlayerReadyButtonProps> = ({
	isReady,
	isSearching,
	disabled = false,
	onToggle,
}) => {
	return (
		<Button
			onClick={onToggle}
			className={cn(
				"justify-center rounded-none uppercase",
				(isReady || isSearching) && "opacity-70",
			)}
			disabled={disabled || isSearching}
			aria-label={
				isSearching
					? "Searching for match"
					: isReady
						? "Mark as not ready"
						: "Mark as ready"
			}
		>
			{isSearching && <Loader2 className="animate-spin" />}
			{!isSearching && (isReady ? <X /> : <Check />)}
			{isSearching && "Searching..."}
			{!isSearching && (isReady ? "Unready" : "Ready")}
		</Button>
	);
};
