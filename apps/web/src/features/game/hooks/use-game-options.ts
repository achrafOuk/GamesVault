import {useQueryClient} from "@tanstack/react-query";
import {useEffect, useState} from "react";
import type {GameType} from "@/features/game/constants";
import {$api} from "@/utils/api";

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

export const useGameOptions = (game: GameType, team_id: number | null) => {
	const [time, setTime] = useState<number>(1);
	const [size, setSize] = useState<number>(2);
	const [teamId, setTeamId] = useState<number | null>(team_id || null);
	const queryClient = useQueryClient();

	const { mutate: create } = $api.useMutation(
		"post",
		"/match-making/create-team",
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
					setTeamId(data.id);
					queryClient
						.invalidateQueries({
							queryKey: $api.queryOptions("get", "/match-making/team").queryKey,
						})
						.then();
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

	useEffect(() => {
		if (teamId) return;
		createTeam();
	}, [createTeam, teamId]);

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
	}, [config, teamId, update]);

	return { time, setTime, size, setSize, createTeam, inviteToTeam };
};
