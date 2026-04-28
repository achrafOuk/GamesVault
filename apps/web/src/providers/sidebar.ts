import {
	createContext,
	createElement,
	type ReactNode,
	useContext,
	useState,
} from "react";

interface SidebarContextData {
	open: boolean;
	setOpen: (open: boolean) => void;
}

interface SidebarProviderProps {
	children: ReactNode;
	defaultOpen?: boolean;
}

const sidebarContext = createContext<SidebarContextData | undefined>(undefined);

export function SidebarProvider({
	children,
	defaultOpen = false,
}: SidebarProviderProps) {
	const [open, setOpen] = useState(defaultOpen);

	return createElement(sidebarContext.Provider, { value: { open, setOpen } }, children);
}

export const useSidebarContext = () => {
	const context = useContext(sidebarContext);

	if (!context) {
		throw new Error("useSidebarContext must be used within a SidebarProvider");
	}
	return context;
};
