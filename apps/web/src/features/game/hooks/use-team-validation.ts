import { useQuery } from "@tanstack/react-query";
import type { Team } from "@/features/game/types";
import { $api } from "@/utils/api";
import { isAllPlayersReady, isMinimumMet } from "../game-options.constants";

interface UseTeamValidationReturn {
	team: Team | null;
	isValidTeam: boolean;
	reason?: string;
}

/**
 * Hook to validate team state and provide derived state for game readiness
 */
export const useTeamValidation = (): UseTeamValidationReturn | Error => {
	const teamQueryOptions = $api.queryOptions("get", "/match-making/team");
	const teamQuery = useQuery(teamQueryOptions);

	if (teamQuery.isError || !teamQuery.data)
		return { name: "error", message: "Failed to load team data" };

	if (!isMinimumMet(teamQuery.data.config))
		return {
			team: (teamQuery.data as Team) || null,
			isValidTeam: false,
			reason: "Invalid team size configuration",
		};

	if (!isAllPlayersReady(teamQuery.data.players))
		return {
			team: (teamQuery.data as Team) || null,
			isValidTeam: false,
			reason: "Not all players are ready",
		};

	return {
		team: (teamQuery.data as Team) || null,
		isValidTeam: true,
	};
};
