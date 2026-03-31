import React, {
	type ReactNode,
	startTransition,
	useCallback,
	useEffect,
	useState,
	ViewTransition,
} from "react";
import { createPortal } from "react-dom";
import { useOutsideClick } from "@/hooks/use-click-outside";
import { DialogProvider, useDialogContext } from "@/providers/dialog";

export type ClickableProps = {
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
	canDismiss?: boolean;
	onOpenChange?: (open: boolean) => void;
}> & {
	Trigger: React.FC<DialogTrigerProps>;
	Body: React.FC<DialogBodyProps>;
};

export const Dialog: DialogProps = ({
	open,
	onOpenChange,
	children,
	canDismiss = true,
}) => {
	const [opend, setOpend] = useState<boolean>(false);
	const value = {
		open: open || opend,
		setOpen: onOpenChange || setOpend,
		canDismiss,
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
	const { open, setOpen, canDismiss } = useDialogContext();
	const [isDoc, setIsDoc] = useState(false);

	const closeDialog = useCallback(() => {
		if (!canDismiss) return;
		startTransition(() => {
			setOpen(false);
		});
	}, [setOpen, canDismiss]);

	const bodyRef = useOutsideClick(closeDialog);

	useEffect(() => {
		if (typeof document !== "undefined") setIsDoc(true);
	}, []);

	if (!isDoc) return;

	return createPortal(
		<ViewTransition>
			<dialog
				aria-modal={true}
				hidden={!open}
				open={open}
				className={
					"fixed inset-0 top-0 left-0 z-1000 flex h-full w-full transform items-center justify-center bg-black/60"
				}
			>
				<div
					ref={bodyRef}
					className={
						"z-1000 flex min-w-sm flex-col gap-4 border border-yellow-400 bg-background p-4 text-white"
					}
				>
					{open && children}
				</div>
			</dialog>
		</ViewTransition>,
		document.body,
	);
};

export const DialogBody = Dialog.Body;
export const DialogTrigger = Dialog.Trigger;
