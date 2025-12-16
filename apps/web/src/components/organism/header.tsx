import { ChevronRight } from "lucide-react";
import { Tomorrow } from "next/font/google";
import type React from "react";

export const tomorrowSans = Tomorrow({
	weight: "500",
	variable: "--font-tomorrow",
	subsets: ["latin"],
});

export const Header: React.FC<{ title: string }> = ({ title }) => (
	<header
		className={`flex items-center gap-2 border-b bg-background p-7 ${tomorrowSans.className} uppercase`}
	>
		{" "}
		<ChevronRight className={"h-4 w-4"} /> {title}
	</header>
);
