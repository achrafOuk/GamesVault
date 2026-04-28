import {createContext, useContext} from "react";

interface DialogContextData {
	open: boolean;
	setOpen: (open: boolean) => void;
	canDismiss: boolean;
}

const DialogContext = createContext<DialogContextData | undefined>(undefined);

export const DialogProvider = DialogContext.Provider;

export const useDialogContext = () => {
	const context = useContext(DialogContext);

	if (!context) {
		throw new Error("useDialogContext must be used within DialogProvider");
	}
	return context;
};
