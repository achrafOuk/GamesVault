import { createContext, useContext } from "react";

interface sidebarContextData {
	open: boolean;
	setOpen: (open: boolean) => void;
}

const sidebarContext = createContext<sidebarContextData | undefined>(undefined);

export const SidebarProvider = sidebarContext.Provider;

export const useSidebarContext = () => {
	const context = useContext(sidebarContext);

	if (!context) {
		throw new Error("useSidebarContext must be used within a SidebarProvider");
	}
	return context;
};
