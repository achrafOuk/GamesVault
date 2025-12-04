import React, {
	createContext,
	type ReactNode,
	useContext,
	useState,
} from "react";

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

export const SideBar: React.FC<{ children: React.ReactNode }> & {
	Header: React.FC<{ children: ReactNode }>;
	Group: React.FC<{ children: ReactNode }>;
	Element: React.FC<{ children: ReactNode }>;
} = ({ children }) => {
	const [open, setOpen] = useState(false);
	const value = { open, setOpen };

	return (
		<sidebarContext.Provider value={value}>
			<aside className={"w-72 border-r"}>{children}</aside>
		</sidebarContext.Provider>
	);
};

const SidebarHeader: React.FC<{ children: ReactNode }> = ({ children }) => {
	const { open, setOpen } = useSidebarContext();
	return <div className={"border-b-2 p-4"}>{children}</div>;
};

const SidebarGroup: React.FC<{ children: ReactNode }> = ({ children }) => {
	return <div className={"flex w-full flex-col gap-2 p-6"}>{children}</div>;
};

const SidebarElement: React.FC<{ children: ReactNode }> = ({ children }) => {
	return (
		<div className={"flex gap-2 rounded-2xl bg-primary p-2 text-sm"}>
			{children}
		</div>
	);
};

SideBar.Header = SidebarHeader;
SideBar.Group = SidebarGroup;
SideBar.Element = SidebarElement;
