import { createContext, useContext } from "react";

interface TabsContextType {
	value: string;
	setValue: (value: string) => void;
}

export const TabsContext = createContext<TabsContextType | undefined>(
	undefined,
);

export const useTabsContext = () => {
	const context = useContext(TabsContext);
	if (!context) {
		throw new Error("useTabsContext must be used within a TabsProvider");
	}
	return context;
};

export const TabsProvider = TabsContext.Provider;
