import {createContext, useContext} from "react";

interface PopoverContextData {
	open: boolean;
	setOpen: (open: boolean) => void;
}

const PopoverContext = createContext<PopoverContextData | undefined>(undefined);

export const PopoverProvider = PopoverContext.Provider;

export const usePopoverContext = () => {
	const context = useContext(PopoverContext);

	if (!context) {
		throw new Error("usePopoverContext must be used within PopoverProvider");
	}
	return context;
};
