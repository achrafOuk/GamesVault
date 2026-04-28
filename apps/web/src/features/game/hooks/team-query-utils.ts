import { $api } from "@/utils/api";

/**
 * Single source of truth for team query options across all hooks
 */
export const TEAM_QUERY_OPTIONS = $api.queryOptions(
	"get",
	"/match-making/team",
);

/**
 * Shared mutation configuration for team-related mutations
 * All mutations that fetch team data use the same invalidation pattern
 */
export const createTeamMutation = () => ({
	meta: {
		invalidatesQueries: [TEAM_QUERY_OPTIONS.queryKey as readonly string[]],
	},
});
