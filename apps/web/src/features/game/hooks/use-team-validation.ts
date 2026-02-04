import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { countReadyPlayers } from "@/features/game/game-options.constants";
import type { Team } from "@/features/game/types";
import { $api } from "@/utils/api";

interface UseTeamValidationReturn {
	team: Team | null;
	readyCount: number;
	canStartGame: boolean;
	isLoading: boolean;
	error: Error | null;
}

/**
 * Hook to validate team state and provide derived state for game readiness
 */
export const useTeamValidation = (): UseTeamValidationReturn => {
	const teamQueryOptions = $api.queryOptions("get", "/match-making/team");
	const teamQuery = useQuery(teamQueryOptions);

	const readyCount = useMemo(() => {
		if (!teamQuery.data) return 0;
		return countReadyPlayers((teamQuery.data as Team).players);
	}, [teamQuery.data]);

	const canStartGame = useMemo(() => {
		if (!teamQuery.data) return false;
		// Can start when all required players (except leader) are ready
		const requiredReadyCount = (teamQuery.data as Team).config.size - 1;
		return readyCount >= requiredReadyCount;
	}, [teamQuery.data, readyCount]);

	return {
		team: (teamQuery.data as Team) || null,
		readyCount,
		canStartGame,
		isLoading: teamQuery.isLoading || teamQuery.isFetching,
		error: teamQuery.error,
	};
};
