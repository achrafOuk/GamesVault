import { ChevronRight, LogOut } from "lucide-react";
import { Tomorrow } from "next/font/google";
import type React from "react";
import { useLogout } from "@/hooks/use-logout";

export const tomorrowSans = Tomorrow({
	weight: "500",
	variable: "--font-tomorrow",
	subsets: ["latin"],
});

export const Header: React.FC<{ title: string }> = ({ title }) => {
	const { logout } = useLogout();

	return (
		<header
			className={`flex items-center justify-between border-b bg-background p-7 ${tomorrowSans.className} uppercase`}
		>
			<div className="flex items-center gap-2">
				<ChevronRight className={"h-4 w-4"} /> {title}
			</div>
			<button
				type="button"
				onClick={logout}
				className="flex cursor-pointer items-center gap-2 text-muted-foreground text-sm transition-colors hover:text-foreground"
			>
				<LogOut className="h-4 w-4" />
				Logout
			</button>
		</header>
	);
};
