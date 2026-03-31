import {
	Gamepad,
	LayoutDashboard,
	LogOut,
	MessageSquare,
	Settings,
	Store,
	User,
} from "lucide-react";
import { usePathname } from "next/navigation";
import type React from "react";
import { SideBar } from "@/components/organism/sidebar";
import { useLogout } from "@/hooks/use-logout";
import { ImportantActionButton } from "../molecules/important-action";
import { tomorrowSans } from "./header";

const MAIN_NAV_ELEMENTS = [
	{
		title: "Dashboard",
		icon: <LayoutDashboard className={"h-6 w-6"} />,
		link: "/dashboard",
	},
	{
		title: "Chat",
		icon: <MessageSquare className={"h-6 w-6"} />,
		link: "/chat",
	},
	{ title: "Game", icon: <Gamepad className={"h-6 w-6"} />, link: "/game" },
	{ title: "Store", icon: <Store className={"h-6 w-6"} />, link: "/store" },
	{ title: "Profile", icon: <User className={"h-6 w-6"} />, link: "/profile" },
];

export const GameSideBar: React.FC = () => {
	const pathname = usePathname();
	const { logout } = useLogout();

	return (
		<SideBar state={false} className={`${tomorrowSans.className}`}>
			<SideBar.Header>PING BANG</SideBar.Header>
			<div className="flex grow items-center pb-36">
				<SideBar.Group>
					{MAIN_NAV_ELEMENTS.map(({ title, icon, link }) => (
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
			</div>
			<SideBar.Footer>
				<SideBar.Element
					href="/settings"
					isActive={pathname === "/settings"}
					title="Settings"
				>
					<Settings className="h-5 w-5" />
				</SideBar.Element>
				<ImportantActionButton
					title="Are you sure you want to leave?"
					onClick={() => logout()}
				>
					<SideBar.Element
						isActive={false}
						title="Logout"
						className="text-base text-primary"
					>
						<LogOut className="h-5 w-5" />
					</SideBar.Element>
				</ImportantActionButton>
			</SideBar.Footer>
		</SideBar>
	);
};
