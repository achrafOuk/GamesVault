import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useEffectEvent } from "react";
import type { GameTypeQuery } from "@/features/game/constants";
import { $api } from "@/utils/api";
import { areObjectsEqual } from "@/utils/objects-equals";
import {
	joinRoomNamespace,
	useSocketEvent,
} from "../../../hooks/use-socket-event";
import { useMatchmakeStore } from "../stores/use-matchmake";
import type { Team } from "../types";
import { TEAM_QUERY_OPTIONS } from "./team-query-utils";
import { updateItem } from "@/utils/query-cache-helpers";

export const useGameOptions = (game: GameTypeQuery) => {
	const router = useRouter();
	const queryClient = useQueryClient();
	const { setIsTeamDialogOpen, teamId, setTeamId, setConfig, config } =
		useMatchmakeStore();

	const teamQuery = useQuery({
		...TEAM_QUERY_OPTIONS,
		enabled: !!teamId,
	});

	// Mutations for team management
	const { mutate: create } = $api.useMutation(
		"post",
		"/match-making/create-team",
		{
			meta: {
				invalidatesQueries: [TEAM_QUERY_OPTIONS.queryKey as readonly string[]],
			},
			onSuccess: (data: Team) => {
				setTeamId(data.id);
				joinRoomNamespace("matchmaking", `team-${data.id}`);
				setConfig(data.config);
			},
		},
	);

	const { mutate: update } = $api.useMutation(
		"post",
		"/match-making/config/{teamId}",
	);

	useSocketEvent<Team>(
		"matchmaking",
		"matchmaking:get-team",
		({ config, id, invitedPlayers, players, searchingForMatch }) => {
			if (id === teamId) {
				setConfig(config);
				queryClient.setQueryData(
					TEAM_QUERY_OPTIONS.queryKey,
					(oldData: Team | undefined) => {
						if (!oldData) return undefined;
						return {
							...oldData,
							config,
							invitedPlayers,
							players,
							searchingForMatch,
						};
					},
				);
			}
		},
	);

	const onConfigChange = useEffectEvent(() => {
		return useMatchmakeStore.subscribe(
			(states) => states.config,
			(config, prevConfig) => {
				if (teamId !== null && config && !areObjectsEqual(config, prevConfig)) {
					update({
						params: { path: { teamId: teamId } },
						body: { config },
					});
				}
			},
		);
	});

	useEffect(() => {
		return onConfigChange();
	}, []);

	// Create team with correct game type
	const createTeam = useCallback(() => {
		return create({
			body: {
				game_type: game === "exploding-kittens" ? "exploding_game" : "football",
			},
		});
	}, [game, create]);

	// Socket listener for match found
	useSocketEvent<{ roomId?: string }>(
		"matchmaking",
		"matchmaking:match-found",
		({ roomId }) => {
			if (roomId && config) {
				setTeamId(null);
				setIsTeamDialogOpen(false);
				queryClient.invalidateQueries({
					queryKey: TEAM_QUERY_OPTIONS.queryKey,
				});
				// redirect user to game room
				if (config.game_type === "football") {
					router.push(`/game/${roomId}`);
				} else if (config.game_type === "explosion_kittens") {
					router.push(`/explodingkittens/${roomId}`);
				}
			}
		},
	);

	// inviteData listener to open team dialog when user is invited to a team
	const onInviteDataChange = useEffectEvent(() => {
		useMatchmakeStore.subscribe(
			(state) => state.inviteData,
			(inviteData) => {
				if (inviteData) {
					setTeamId(inviteData.teamId);
					setConfig(inviteData.config);
					setIsTeamDialogOpen(true);
				}
			},
		);
	});
	useEffect(() => {
		return onInviteDataChange();
	}, []);

	return {
		createTeam,
		teamQuery,
	};
};
