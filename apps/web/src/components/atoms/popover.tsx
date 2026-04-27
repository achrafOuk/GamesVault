import React, { type ReactNode, startTransition, useCallback, useState, ViewTransition, } from "react";
import { useOutsideClick } from "@/hooks/use-click-outside";
import { cn } from "@/lib/utils";
import { PopoverProvider, usePopoverContext } from "@/providers/popover";

type ClickableProps = {
	onClick?: React.MouseEventHandler<HTMLElement>;
};

interface PopoverTriggerProps {
	children: React.ReactElement<ClickableProps>;
}

interface PopoverContentProps {
	children: React.ReactNode;
	side?: "top" | "bottom" | "left" | "right";
	className?: string;
	closeOnOutsideClick?: boolean;
}

type PopoverProps = React.FC<{
	children: ReactNode;
	open?: boolean;
	onOpenChange?: (open: boolean) => void;
}> & {
	Trigger: React.FC<PopoverTriggerProps>;
	Content: React.FC<PopoverContentProps>;
};

export const Popover: PopoverProps = ({ open, onOpenChange, children }) => {
	const [opened, setOpened] = useState<boolean>(false);
	const value = {
		open: open || opened,
		setOpen: onOpenChange || setOpened,
	};
	return (
		<PopoverProvider value={value}>
			<div className={"relative"}>{children}</div>
		</PopoverProvider>
	);
};

Popover.Trigger = ({ children }) => {
	const { setOpen } = usePopoverContext();

	return React.cloneElement(children, {
		onClick: (event) => {
			children.props.onClick?.(event);
			startTransition(() => {
				setOpen(true);
			});
		},
	});
};

Popover.Content = ({ children, side = "bottom", className, closeOnOutsideClick = true }) => {
	const { open, setOpen } = usePopoverContext();

	const closePopover = useCallback(() => {
		startTransition(() => {
			setOpen(false);
		});
	}, [setOpen]);

	const contentRef = useOutsideClick(closeOnOutsideClick ? closePopover : () => {});

	const sideClasses = {
		top: "bottom-full mb-2",
		bottom: "top-full mt-2",
		left: "right-full mr-2",
		right: "left-full ml-2",
	};

	return (
		<ViewTransition>
			{open && (
				<div
					ref={contentRef}
					className={cn(
						"absolute z-50 flex w-max max-w-sm flex-col gap-2 border border-yellow-400 bg-background p-3 text-white",
						sideClasses[side],
						className,
					)}
				>
					{children}
				</div>
			)}
		</ViewTransition>
	);
};

export const PopoverTrigger = Popover.Trigger;
export const PopoverContent = Popover.Content;
