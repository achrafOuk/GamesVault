import React, {type ReactNode, startTransition, useCallback, useState, ViewTransition} from "react";
import {useOutsideClick} from "@/hooks/use-click-outside";
import {DialogProvider, useDialogContext} from "@/providers/dialog";

type ClickableProps = {
	onClick?: React.MouseEventHandler<HTMLElement>;
};

interface DialogTrigerProps {
	children: React.ReactElement<ClickableProps>;
}

interface DialogBodyProps {
	children: React.ReactNode;
}

type DialogProps = React.FC<{
	children: ReactNode;
	className?: string;
	open?: boolean;
	onOpenChange?: (open: boolean) => void;
}> & {
	Trigger: React.FC<DialogTrigerProps>;
	Body: React.FC<DialogBodyProps>;
};

export const Dialog: DialogProps = ({ open, onOpenChange, children }) => {
	const [opend, setOpend] = useState<boolean>(false);
	const value = {
		open: open || opend,
		setOpen: onOpenChange || setOpend,
	};
	return <DialogProvider value={value}>{children}</DialogProvider>;
};

Dialog.Trigger = ({ children }) => {
	const { setOpen } = useDialogContext();

	return React.cloneElement(children, {
		onClick: (event) => {
			children.props.onClick?.(event);
			startTransition(() => {
				setOpen(true);
			});
		},
	});
};

Dialog.Body = ({ children }) => {
	const { open, setOpen } = useDialogContext();

	const closeDialog = useCallback(() => {
		startTransition(() => {
			setOpen(false);
		});
	}, [setOpen]);

	const bodyRef = useOutsideClick(closeDialog);

	return (
		<ViewTransition>
			<dialog
				aria-modal={true}
				hidden={!open}
				open={open}
				className={
					"absolute top-0 left-0 z-1000 flex h-full w-full items-center justify-center bg-black/40"
				}
			>
				<div
					ref={bodyRef}
					className={
						"z-1000 flex min-w-sm flex-col gap-4 border border-yellow-400 bg-background p-4 text-white"
					}
				>
					{children}
				</div>
			</dialog>
		</ViewTransition>
	);
};

export const DialogBody = Dialog.Body;
export const DialogTrigger = Dialog.Trigger;
