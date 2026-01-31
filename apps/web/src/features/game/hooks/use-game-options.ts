import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import type { GameType } from "@/features/game/constants";
import { $api } from "@/utils/api";
import { useMatchmakeStore } from "../stores/use-matchmake";
import { joinRoomNamespace, useSocketEvent } from "./use-socket-event";

type GameOptions =
	| {
			game_type: "explosion_kittens";
			size: number;
	  }
	| {
			game_type: "football";
			time: number;
			size: number;
	  };

type Player = {
	id: number;
	isLeader: boolean;
	username: string;
	status: "pending" | "accepted";
};

export type Team = {
	id: number;
	players: Array<Player>;
	config: GameOptions;
};

export const useGameOptions = (game: GameType, team_id: number | null) => {
	const [time, setTime] = useState<number>(1);
	const [size, setSize] = useState<number>(2);
	const [teamId, setTeamId] = useState<number | null>(team_id || null);
	const queryClient = useQueryClient();
	const teamQueryOptions = $api.queryOptions("get", "/match-making/team");
	const { inviteData } = useMatchmakeStore();
	const teamQuery = useQuery({
		...teamQueryOptions,
		initialData: {
			id: 0,
			players: [],
			config:
				game === "kittens"
					? {
							game_type: "explosion_kittens",
							size: 2,
						}
					: {
							game_type: "football",
							time: 1,
							size: 2,
						},
		},
		enabled: !!teamId,
	});

	const { mutate: create } = $api.useMutation(
		"post",
		"/match-making/create-team",
		{
			meta: {
				// invalidatesQueries: teamQueryOptions.queryKey as readonly string[],
			},
		},
	);
	const { mutate: invite } = $api.useMutation(
		"post",
		"/match-making/invite/{invitedId}",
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
				};

	const createTeam = () => {
		create(
			{
				body: config,
			},
			{
				onSuccess: (data) => {
					console.log("Creating a room with ID:", data.id);
					joinRoomNamespace("matchmaking", `team-${data.id}`);
					setTeamId(data.id);
				},
			},
		);
	};

	const inviteToTeam = (invitedId: number) => {
		invite({
			params: {
				path: {
					invitedId: invitedId,
				},
			},
		});
	};

	useSocketEvent<Team>("matchmaking", "matchmaking:get-team", (team) => {
		console.log("Received team via socket:", team);
		queryClient.setQueryData(teamQueryOptions.queryKey, team);
	});

	useEffect(() => {
		if (teamId || inviteData) return;
		createTeam();
	}, [createTeam, teamId, inviteData]);

	useEffect(() => {
		if (teamQuery.data && !teamId) {
			setSize(teamQuery.data.config.size);
			if (teamQuery.data.config.game_type === "football") {
				setTime(teamQuery.data.config.time);
			}
			setTeamId(teamQuery.data.id);
			joinRoomNamespace("matchmaking", `team-${teamQuery.data.id}`);
		}
	}, [teamQuery, teamId, inviteData]);

	useEffect(() => {
		if (!teamId) return;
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
		console.log("Updated team config via API:", config);
	}, [time, size, teamId, update]);

	return { time, setTime, size, setSize, createTeam, inviteToTeam, teamQuery };
};
