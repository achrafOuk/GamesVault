import { ChevronRight } from "lucide-react";
import { Tomorrow } from "next/font/google";
import type React from "react";

export const tomorrowSans = Tomorrow({
	weight: "500",
	variable: "--font-tomorrow",
	subsets: ["latin"],
});

export const Header: React.FC<{ title: string }> = ({ title }) => {
	return (
		<header
			className={`flex items-center border-b bg-background p-7 ${tomorrowSans.className} uppercase`}
		>
			<div className="flex items-center gap-2 text-xl font-bold">
				<ChevronRight className={"h-5 w-5"} /> {title}
			</div>
		</header>
	);
};
