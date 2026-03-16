import {Gamepad, LayoutDashboard, LogOut, MessageSquare, Settings, Store, User,} from "lucide-react";
import {Poppins} from "next/font/google";
import {usePathname} from "next/navigation";
import type React from "react";
import {useState} from "react";
import {SideBar} from "@/components/organism/sidebar";
import {useLogout} from "@/hooks/use-logout";
import {Button} from "@/components/atoms/button";

const poppins = Poppins({
	variable: "--font-poppins",
	weight: ["500", "600", "700"],
});

const MAIN_NAV_ELEMENTS = [
	{ title: "Dashboard", icon: <LayoutDashboard className={"h-5 w-5"} />, link: "/" },
	{ title: "Chat", icon: <MessageSquare className={"h-5 w-5"} />, link: "/chat" },
	{ title: "Game", icon: <Gamepad className={"h-5 w-5"} />, link: "/game" },
	{ title: "Store", icon: <Store className={"h-5 w-5"} />, link: "/store" },
];

const BOTTOM_NAV_ELEMENTS = [
	{ title: "Settings", icon: <Settings className={"h-5 w-5"} />, link: "/settings" },
	{ title: "Profile", icon: <User className={"h-5 w-5"} />, link: "/profile" },
];

export const GameSideBar: React.FC = () => {
	const pathname = usePathname();
	const { logout } = useLogout();
	const [showConfirm, setShowConfirm] = useState(false);

	return (
		<>
			<SideBar state={false} className={`${poppins.className}`}>
				<SideBar.Header>PING BANG</SideBar.Header>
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
				<div className="mx-4 border-t border-white/10" />
				<SideBar.Group>
					{BOTTOM_NAV_ELEMENTS.map(({ title, icon, link }) => (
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
				<div className="grow" />
				<SideBar.Footer>
					<SideBar.Element
						isActive={false}
						title="Logout"
						onClick={() => setShowConfirm(true)}
						className="text-primary text-base"
					>
						<LogOut className="h-6 w-6" />
					</SideBar.Element>
				</SideBar.Footer>
			</SideBar>

			{showConfirm && (
				<div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50">
					<div className="flex flex-col gap-6 rounded-lg border border-white/10 bg-background p-8 shadow-2xl">
						<p className="text-center text-lg font-semibold">
							Are you sure you want to leave?
						</p>
						<div className="flex justify-center gap-4">
							<Button
								variant="primary"
								onClick={() => setShowConfirm(false)}
								className="text-white"
							>
								No, Stay
							</Button>
							<Button
								variant="outline"
								onClick={logout}
								className="text-white"
							>
								Yes
							</Button>
						</div>
					</div>
				</div>
			)}
		</>
	);
};
