import {useQuery, useQueryClient} from "@tanstack/react-query";
import {useEffect} from "react";
import type {User} from "@/features/game/components/atoms/friend-accept";
import {useSocketEvent} from "@/features/game/hooks/use-socket-event";
import {useMatchmakeStore} from "@/features/game/stores/use-matchmake";
import {$api} from "@/utils/api";

export type GameConfig =
	| {
			game_type: "football";
			size: number;
			time: number;
	  }
	| {
			game_type: "explosion_kittens";
			size: number;
	  };

export interface MatchmakingInvite {
	teamId: number;
	inviter: User;
	config: GameConfig;
}
/**
 * Hook to manage matchmaking state, team data, and socket events
 */
export function useMatchmaking() {
	const queryClient = useQueryClient();
	const team = useQuery($api.queryOptions("get", "/match-making/team"));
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
	const leaveTeamMutation = $api.useMutation(
		"post",
		"/match-making/leave/{teamId}",
	);

	const acceptTeamMutation = $api.useMutation(
		"post",
		"/match-making/invite/{teamId}/accept",
	);

	const declineTeamMutation = $api.useMutation(
		"post",
		"/match-making/invite/{teamId}/decline",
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

	// Sync team data with store
	useEffect(() => {
		if (team.data) {
			setResumeGame(true);
			setTeamId(team.data.id);
		}
	}, [team.data, setResumeGame, setTeamId]);
	// Leave team handler
	const leaveTeam = () => {
		if (!team.data) return;
		leaveTeamMutation.mutate({
			params: {
				path: {
					teamId: team.data.id,
				},
			},
		});
		setTeamId(null);
	};
	// Continue with existing team
	const continueWithTeam = () => {
		setResumeGame(false);
		setIsTeamDialogOpen(true);
	};

	const acceptInvite = () => {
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
				onSuccess: () => {
					queryClient.invalidateQueries({
						queryKey: $api.queryOptions("get", "/match-making/team").queryKey,
					});
				},
			},
		);
		setIsInviteDialogOpen(false);
	};

	const declineInvite = () => {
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
				onSuccess: () => {
					queryClient.invalidateQueries({
						queryKey: $api.queryOptions("get", "/match-making/team").queryKey,
					});
				},
			},
		);
		setIsInviteDialogOpen(false);
	};
	return {
		team: team.data,
		isLoading: team.isLoading,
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
	};
}
