import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import type { Player, Team } from "@/features/game/types";
import { $api } from "@/utils/api";

interface UseCurrentPlayerReturn {
	player: Player | null;
	isLeader: boolean;
	status: "ready" | "not-ready" | null;
	isLoading: boolean;
	error: Error | null;
}

/**
 * Hook to get the current user's player data from the team
 */
export const useCurrentPlayer = (): UseCurrentPlayerReturn => {
	const userQuery = useQuery($api.queryOptions("get", "/auth/me"));
	const teamQueryOptions = $api.queryOptions("get", "/match-making/team");
	const teamQuery = useQuery(teamQueryOptions);

	const player = useMemo((): Player | null => {
		if (!userQuery.data || !teamQuery.data) return null;

		const currentUserId = userQuery.data.id;
		const foundPlayer = (teamQuery.data as Team).players.find(
			(p: Player) => p.id === currentUserId,
		);

		return foundPlayer || null;
	}, [userQuery.data, teamQuery.data]);

	const status = useMemo(
		() => (player?.status === "ready" ? "ready" : player ? "not-ready" : null),
		[player],
	);

	return {
		player,
		isLeader: player?.isLeader ?? false,
		status,
		isLoading: userQuery.isLoading || teamQuery.isLoading,
		error: userQuery.error || teamQuery.error,
	};
};
