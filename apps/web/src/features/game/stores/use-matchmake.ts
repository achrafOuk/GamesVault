import { create } from "zustand/react";
import type { GameType } from "@/features/game/constants";
import type { MatchmakingInvite } from "@/features/game/hooks/use-matchmaking";

type matchmakeStore = {
	teamId: number | null;
	setTeamId: (id: number | null) => void;
	game: GameType;
	setGame: (game: GameType) => void;
	resumeGame: boolean;
	setResumeGame: (resume: boolean) => void;
	isTeamDialogOpen: boolean;
	setIsTeamDialogOpen: (isOpen: boolean) => void;
	isInviteDialogOpen: boolean;
	setIsInviteDialogOpen: (isOpen: boolean) => void;
	inviteData: MatchmakingInvite | null;
	setInviteData: (data: MatchmakingInvite | null) => void;
};

export const useMatchmakeStore = create<matchmakeStore>((set, get) => ({
	teamId: null,
	setTeamId: (id: number | null) => set({ teamId: id }),
	game: "foot",
	setGame: (game: GameType) => set({ game }),
	resumeGame: false,
	setResumeGame: (resume: boolean) => set({ resumeGame: resume }),
	isTeamDialogOpen: false,
	setIsTeamDialogOpen: (isOpen: boolean) => set({ isTeamDialogOpen: isOpen }),
	isInviteDialogOpen: false,
	setIsInviteDialogOpen: (isOpen: boolean) =>
		set({ isInviteDialogOpen: isOpen }),
	inviteData: null,
	setInviteData: (data: MatchmakingInvite | null) => set({ inviteData: data }),
}));
