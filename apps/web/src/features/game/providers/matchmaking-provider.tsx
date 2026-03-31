"use client";

import { createContext, type ReactNode, useContext } from "react";
import { useMatchmaking } from "@/features/game/hooks/use-matchmaking";

type MatchmakingContextValue = ReturnType<typeof useMatchmaking>;

const MatchmakingContext = createContext<MatchmakingContextValue | undefined>(
	undefined,
);

export const MatchmakingProvider = ({ children }: { children: ReactNode }) => {
	const value = useMatchmaking();

	return (
		<MatchmakingContext.Provider value={value}>
			{children}
		</MatchmakingContext.Provider>
	);
};

export const useMatchmakingContext = (): MatchmakingContextValue => {
	const context = useContext(MatchmakingContext);

	if (!context) {
		throw new Error(
			"useMatchmakingContext must be used within MatchmakingProvider",
		);
	}

	return context;
};
