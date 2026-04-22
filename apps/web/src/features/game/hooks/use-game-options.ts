import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { GameType } from "@/features/game/constants";
import { $api } from "@/utils/api";
import {
	joinRoomNamespace,
	useSocketEvent,
} from "../../../hooks/use-socket-event";
import { useMatchmakeStore } from "../stores/use-matchmake";
import type { GameOptions, Team } from "../types";

export const useGameOptions = (game: GameType, team_id: number | null) => {
	const [time, setTime] = useState<number>(1);
	const default_size = game === "kittens" ? 2 : 1;
	const [size, setSize] = useState<number>(default_size);
	const [teamId, setTeamId] = useState<number | null>(team_id || null);
	const [fieldColor, setFieldColor] = useState<"green" | "black">("green");
	const router = useRouter();

	const queryClient = useQueryClient();
	const teamQueryOptions = $api.queryOptions("get", "/match-making/team");
	const { inviteData, setIsTeamDialogOpen } = useMatchmakeStore();
	const teamQuery = useQuery({
		...teamQueryOptions,
		enabled: !!teamId,
	});

	const { mutate: create } = $api.useMutation(
		"post",
		"/match-making/create-team",
		{
			meta: {
				invalidatesQueries: [teamQueryOptions.queryKey as readonly string[]],
			},
			onSuccess: (data) => {
				setTeamId(data.id);
				joinRoomNamespace("matchmaking", `team-${data.id}`);
			},
		},
	);

	const { mutate: update } = $api.useMutation(
		"post",
		"/match-making/config/{teamId}",
	);

	const config: GameOptions =
		game === "kittens"
			? {
					game_type: "explosion_kittens",
					size: size,
				}
			: {
					game_type: "football",
					time: time,
					size: size,
					field_color: fieldColor,
				};

	const createTeam = () => {
		return create({
			body: {
				game_type: game === "kittens" ? "exploding_game" : "football",
			},
		});
	};

	useSocketEvent<Team>("matchmaking", "matchmaking:get-team", (team) => {
		////////console.log("Received team via socket:", team);
		queryClient.setQueryData(teamQueryOptions.queryKey, team);
	});

	useSocketEvent<{ roomId?: string }>(
		"matchmaking",
		"matchmaking:match-found",
		({ roomId }) => {
			if (roomId) {
				setTeamId(null);
				setIsTeamDialogOpen(false);
				// redirect user to game room
				if (config.game_type === "football") {
					router.push(`/game/${roomId}`);
				} else if (config.game_type === "explosion_kittens") {
					router.push(`/explodingkittens/${roomId}`);
				}
			}
		},
	);

	useEffect(() => {
		if (teamId || inviteData) return;
		createTeam();
	}, [teamId, inviteData, createTeam]);

	useEffect(() => {
		if (teamQuery.data && !teamId) {
			setSize(teamQuery.data.config.size);
			if (teamQuery.data.config.game_type === "football") {
				setTime(teamQuery.data.config.time);
				setFieldColor(teamQuery.data.config.field_color);
			}
			setTeamId(teamQuery.data.id);
			joinRoomNamespace("matchmaking", `team-${teamQuery.data.id}`);
		}
	}, [teamQuery, teamId]);

	useEffect(() => {
		if (teamQuery.isLoading || teamQuery.isFetching) return;
		if (!teamQuery.data) setIsTeamDialogOpen(false);
	}, [teamQuery, setIsTeamDialogOpen]);

	useEffect(() => {
		if (!teamId || inviteData) return;
		update({
			params: {
				path: {
					teamId: teamId,
				},
			},
			body: {
				config: config,
			},
		});
		////////console.log("Updated team config via API:", config);
	}, [teamId, inviteData, update, config]);

	return {
		time,
		setTime,
		size,
		setSize,
		fieldColor,
		setFieldColor,
		createTeam,
		teamQuery,
	};
};
