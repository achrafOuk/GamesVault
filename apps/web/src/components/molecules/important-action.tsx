import { useState } from "react";
import { Button } from "../atoms/button";
import {
	type ClickableProps,
	Dialog,
	DialogBody,
	DialogTrigger,
} from "../atoms/dialog";

interface ImportantActionButtonProps {
	onClick?: () => void;
	disabled?: boolean;
	title?: string;
	followUp?: string;
	children: React.ReactElement<ClickableProps>;
}

export const ImportantActionButton: React.FC<ImportantActionButtonProps> = ({
	children,
	onClick,
	title,
	followUp,
}) => {
	const [open, setOpen] = useState(false);

	return (
		<Dialog open={open} onOpenChange={setOpen}>
			<DialogTrigger>{children}</DialogTrigger>
			<DialogBody>
				<div className="flex flex-col gap-6">
					<div>
						<p className="font-medium">
							{title ?? "Are you sure you want to proceed ?"}
						</p>
						<p className="text-gray-400 text-sm">
							{followUp ?? "This action cannot be undone."}
						</p>
					</div>

					<div className="flex w-full justify-center gap-2">
						<Button
							onClick={() => setOpen(false)}
							variant={"secondary"}
							className="w-full justify-center rounded-none"
						>
							Cancel
						</Button>
						<Button
							className="w-full justify-center rounded-none"
							onClick={() => {
								onClick?.();
								setOpen(false);
							}}
						>
							Confirm
						</Button>
					</div>
				</div>
			</DialogBody>
		</Dialog>
	);
};
