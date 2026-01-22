import Image from "next/image";
import type React from "react";
import {cn} from "@/lib/utils";

interface ChevronPxProps {
	side: "right" | "left";
	className?: string;
	onClick?: () => void;
}

export const ChevronPx: React.FC<ChevronPxProps> = ({
	side,
	className,
	onClick,
}) => {
	return (
		<button
			type={"button"}
			onClick={onClick}
			className={cn("cursor-pointer", className)}
		>
			<Image
				className={side === "left" ? "rotate-180" : ""}
				src={"/chevron-px.svg"}
				height={50}
				width={50}
				alt={`chevron ${side}`}
			/>
		</button>
	);
};
