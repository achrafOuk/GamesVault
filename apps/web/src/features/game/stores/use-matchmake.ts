import { subscribeWithSelector } from "zustand/middleware";
import { create } from "zustand/react";
import type { GameTypeQuery } from "@/features/game/constants";
import type { MatchmakingInvite } from "@/features/game/hooks/use-matchmaking";
import type { GameOptions } from "../types";

type matchmakeStore = {
	teamId: number | null;
	setTeamId: (id: number | null) => void;
	game: GameTypeQuery;
	setGame: (game: GameTypeQuery) => void;
	resumeGame: boolean;
	setResumeGame: (resume: boolean) => void;
	isTeamDialogOpen: boolean;
	setIsTeamDialogOpen: (isOpen: boolean) => void;
	isInviteDialogOpen: boolean;
	setIsInviteDialogOpen: (isOpen: boolean) => void;
	inviteData: MatchmakingInvite | null;
	setInviteData: (data: MatchmakingInvite | null) => void;
	config: GameOptions | null;
	setConfig: (config: GameOptions | null) => void;
};

export const useMatchmakeStore = create(
	subscribeWithSelector<matchmakeStore>((set) => ({
		teamId: null,
		setTeamId: (id: number | null) => set({ teamId: id }),
		game: "football",
		setGame: (game: GameTypeQuery) => set({ game }),
		resumeGame: false,
		setResumeGame: (resume: boolean) => set({ resumeGame: resume }),
		isTeamDialogOpen: false,
		setIsTeamDialogOpen: (isOpen: boolean) => set({ isTeamDialogOpen: isOpen }),
		isInviteDialogOpen: false,
		setIsInviteDialogOpen: (isOpen: boolean) =>
			set({ isInviteDialogOpen: isOpen }),
		inviteData: null,
		setInviteData: (data: MatchmakingInvite | null) =>
			set({ inviteData: data }),
		config: null,
		setConfig: (config: GameOptions | null) => set({ config: config }),
	})),
);
