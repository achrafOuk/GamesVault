import {
	Gamepad,
	LayoutDashboard,
	MessageSquare,
	Settings,
	Store,
	User,
} from "lucide-react";
import { Poppins } from "next/font/google";
import { usePathname } from "next/navigation";
import type React from "react";
import { useEffect } from "react";
import { SideBar } from "@/components/organism/sidebar";

const poppins = Poppins({
	variable: "--font-poppins",
	weight: ["500", "600", "700"],
});

const SIDE_BAR_ELEMENTS = [
	{
		title: "Dashboard",
		icon: <LayoutDashboard className={"h-5 w-5"} />,
		link: "/",
	},
	{
		title: "Chat",
		icon: <MessageSquare className={"h-5 w-5"} />,
		link: "/chat",
	},
	{ title: "Game", icon: <Gamepad className={"h-5 w-5"} />, link: "/game" },
	{ title: "Store", icon: <Store className={"h-5 w-5"} />, link: "/store" },
	{
		title: "Settings",
		icon: <Settings className={"h-5 w-5"} />,
		link: "/settings",
	},
	{ title: "Profile", icon: <User className={"h-5 w-5"} />, link: "/profile" },
];

export const GameSideBar: React.FC = () => {
	const pathname = usePathname();

	return (
		<SideBar state={pathname !== "/game"} className={`${poppins.className}`}>
			<SideBar.Header>Ping Pong</SideBar.Header>
			<SideBar.Group>
				{SIDE_BAR_ELEMENTS.map(({ title, icon, link }) => (
					<SideBar.Element
						href={link}
						isActive={pathname === link}
						key={title}
						title={title}
					>
						{icon}
					</SideBar.Element>
				))}
			</SideBar.Group>
		</SideBar>
	);
};
