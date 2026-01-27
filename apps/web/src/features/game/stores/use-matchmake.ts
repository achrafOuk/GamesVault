import {create} from "zustand/react";
import type {GameType} from "@/features/game/constants";

type matchmakeStore = {
	teamId: number | null;
	setTeamId: (id: number) => void;
	game: GameType;
	setGame: (game: GameType) => void;
	resumeGame: boolean;
	setResumeGame: (resume: boolean) => void;
	isTeamDialogOpen: boolean;
	setIsTeamDialogOpen: (isOpen: boolean) => void;
};

export const useMatchmakeStore = create<matchmakeStore>((set, get) => ({
	teamId: null,
	setTeamId: (id: number) => set({ teamId: id }),
	game: "foot",
	setGame: (game: GameType) => set({ game }),
	resumeGame: false,
	setResumeGame: (resume: boolean) => set({ resumeGame: resume }),
	isTeamDialogOpen: false,
	setIsTeamDialogOpen: (isOpen: boolean) => set({ isTeamDialogOpen: isOpen }),
}));
