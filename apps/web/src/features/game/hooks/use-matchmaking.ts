import { useQuery } from "@tanstack/react-query";
import { useCallback, useEffect } from "react";
import { useMatchmakeStore } from "@/features/game/stores/use-matchmake";
import {
	joinRoomNamespace,
	useSocketEmit,
	useSocketEvent,
} from "@/hooks/use-socket-event";
import { $api } from "@/utils/api";
import type { GameOptions, User } from "../types";
import { createTeamMutation, TEAM_QUERY_OPTIONS } from "./team-query-utils";

export type GameConfig = GameOptions;

export interface MatchmakingInvite {
	teamId: number;
	inviter: User;
	config: GameConfig;
}
/**
 * Hook to manage matchmaking state, team data, and socket events
 */
export function useMatchmaking() {
	const team = useQuery(TEAM_QUERY_OPTIONS);
	const {
		setTeamId,
		resumeGame,
		setResumeGame,
		setIsTeamDialogOpen,
		isInviteDialogOpen,
		setIsInviteDialogOpen,
		setInviteData,
		inviteData,
	} = useMatchmakeStore();
	const { emit } = useSocketEmit("matchmaking");

	// Mutations for team management
	const leaveTeamMutation = $api.useMutation(
		"post",
		"/match-making/leave/{teamId}",
		{
			...createTeamMutation(),
			onSettled: () => {
				setTeamId(null);
				setIsTeamDialogOpen(false);
			},
		},
	);

	const acceptTeamMutation = $api.useMutation(
		"post",
		"/match-making/invite/{teamId}/accept",
		createTeamMutation(),
	);

	const declineTeamMutation = $api.useMutation(
		"post",
		"/match-making/invite/{teamId}/decline",
		createTeamMutation(),
	);

	// Listen to matchmaking invites
	useSocketEvent<MatchmakingInvite>(
		"matchmaking",
		"matchmaking:invite",
		(config) => {
			setIsInviteDialogOpen(true);
			setInviteData(config);
		},
	);

	// Guard wrapper for socket emit functions
	const emitIfTeamExists = useCallback(
		(event: string) => {
			if (!team.data) return;
			emit(event);
		},
		[team.data, emit],
	);

	const readyForMatch = useCallback(
		() => emitIfTeamExists("matchmaking:ready"),
		[emitIfTeamExists],
	);

	const unreadyForMatch = useCallback(
		() => emitIfTeamExists("matchmaking:unready"),
		[emitIfTeamExists],
	);

	const startMatchmaking = useCallback(
		() => emitIfTeamExists("matchmaking:handle-matchmaking"),
		[emitIfTeamExists],
	);

	const cancelMatchmaking = useCallback(
		() => emitIfTeamExists("matchmaking:cancel-matchmaking"),
		[emitIfTeamExists],
	);

	// Sync team data with store
	useEffect(() => {
		if (team.data) {
			setIsTeamDialogOpen(true);
			setTeamId(team.data.id);
		}
	}, [team.data, setIsTeamDialogOpen, setTeamId]);

	// Leave team handler
	const leaveTeam = useCallback(() => {
		if (!team.data) return;
		leaveTeamMutation.mutate({
			params: {
				path: {
					teamId: team.data.id,
				},
			},
		});
		setTeamId(null);
	}, [team.data, leaveTeamMutation, setTeamId]);
	// Continue with existing team
	const continueWithTeam = () => {
		setIsTeamDialogOpen(true);
	};

	const acceptInvite = useCallback(() => {
		if (!inviteData) return;
		acceptTeamMutation.mutate(
			{
				params: {
					path: {
						teamId: inviteData.teamId,
					},
				},
			},
			{
				// biome-ignore lint/suspicious/noExplicitAny: <flexible error handle>
				onError: (err: any) => {
					if (err instanceof Error) console.log(err.message);
					setIsInviteDialogOpen(false);
				},
				onSuccess: () => {
					joinRoomNamespace("matchmaking", `team-${inviteData.teamId}`);
					setIsInviteDialogOpen(false);
				},
			},
		);
	}, [inviteData, acceptTeamMutation, setIsInviteDialogOpen]);

	const declineInvite = useCallback(() => {
		if (!inviteData) return;
		declineTeamMutation.mutate(
			{
				params: {
					path: {
						teamId: inviteData.teamId,
					},
				},
			},
			{
				onSettled: () => setIsInviteDialogOpen(false),
			},
		);
	}, [inviteData, declineTeamMutation, setIsInviteDialogOpen]);
	return {
		team: team.data,
		isLoading: team.isLoading,
		isError: team.isError,
		resumeGame,
		setResumeGame,
		leaveTeam,
		continueWithTeam,
		isInviteDialogOpen,
		setIsInviteDialogOpen,
		inviteData,
		setInviteData,
		declineInvite,
		acceptInvite,
		readyForMatch,
		unreadyForMatch,
		startMatchmaking,
		cancelMatchmaking,
	};
}
