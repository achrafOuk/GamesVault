import { Bell } from "lucide-react";
import { Pixelify_Sans, Tomorrow } from "next/font/google";
import Image from "next/image";
import type React from "react";
import { useEffect, useRef, useState } from "react";
import { useNotifications } from "@/hooks/use-notifications";

export const tomorrowSans = Tomorrow({
	weight: "500",
	variable: "--font-tomorrow",
	subsets: ["latin"],
});

export const pixelify = Pixelify_Sans({
	weight: ["400", "500"],
	subsets: ["latin"],
	variable: "--pixelify-sans",
	preload: false,
});

type Status = "online" | "offline" | "busy";

const STATUS_CONFIG: Record<Status, { color: string; label: string }> = {
	online: { color: "bg-green-500", label: "Online" },
	offline: { color: "bg-gray-500", label: "Offline" },
	busy: { color: "bg-red-500", label: "Busy" },
};

interface HeaderProps {
	title: string;
	nickname?: string;
	profilePic?: string | null;
	level?: number;
}

export const Header: React.FC<HeaderProps> = ({
	title,
	nickname,
	profilePic,
	// level,
}) => {
	const { notifications, unreadCount, markAllAsRead } = useNotifications();
	const [status, setStatus] = useState<Status>("online");
	const [menuOpen, setMenuOpen] = useState(false);
	const [notifOpen, setNotifOpen] = useState(false);
	const menuRef = useRef<HTMLDivElement>(null);

	useEffect(() => {
		const handleClickOutside = (e: MouseEvent) => {
			if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
				setMenuOpen(false);
				setNotifOpen(false);
			}
		};
		document.addEventListener("mousedown", handleClickOutside);
		return () => document.removeEventListener("mousedown", handleClickOutside);
	}, []);

	return (
		<header
			className={`sticky top-0 flex items-center justify-between border-white/10 border-b p-7 ${tomorrowSans.className} z-1000 bg-background/10 uppercase backdrop-blur-md`}
		>
			<div className="flex items-center gap-2 text-xl">{title}</div>
			{nickname && (
				<div className="flex items-center gap-2">
					<span
						className={`${pixelify.className} rounded-full bg-white/10 px-4 py-1.5 font-bold text-sm`}
					>
						{nickname}
					</span>
					<div className="relative" ref={menuRef}>
						<button
							type="button"
							onClick={() => {
								if (!notifOpen) markAllAsRead();
								setNotifOpen(!notifOpen);
								setMenuOpen(false);
							}}
							className="-top-1 -right-1 absolute z-10 flex h-5 w-5 cursor-pointer items-center justify-center rounded-full bg-background text-white"
						>
							<Bell className="h-3 w-3" />
							{unreadCount > 0 && (
								<span className="-top-1 -right-1 absolute flex h-3 w-3 items-center justify-center rounded-full bg-red-500 font-bold text-[7px] text-white">
									{unreadCount > 9 ? "9+" : unreadCount}
								</span>
							)}
						</button>
						{notifOpen && (
							<div className="absolute top-full right-0 z-50 mt-2 w-72 overflow-hidden rounded-md border border-white/10 bg-background shadow-lg">
								<div className="flex items-center justify-between border-white/10 border-b px-4 py-2">
									<span className="font-semibold text-muted-foreground text-xs normal-case">
										Notifications
									</span>
									<button
										type="button"
										onClick={() => setNotifOpen(false)}
										className="cursor-pointer text-[14px] text-muted-foreground normal-case transition-colors hover:text-foreground"
									>
										x
									</button>
								</div>
								<div className="scrollbar max-h-64 overflow-y-auto">
									{notifications.length === 0 ? (
										<p className="p-4 text-center text-muted-foreground text-sm normal-case">
											No notifications yet :(
										</p>
									) : (
										notifications.map((notif) => (
											<div
												key={notif.id}
												className="border-white/5 border-b px-4 py-3 text-foreground text-sm normal-case transition-colors hover:bg-white/5"
											>
												{notif.message}
											</div>
										))
									)}
								</div>
							</div>
						)}
						{profilePic ? (
							<Image
								src={profilePic}
								alt={nickname}
								width={44}
								height={44}
								className="rounded-full object-cover"
							/>
						) : (
							<Image
								src="/header/profile default header.jpg"
								alt="Default avatar"
								width={44}
								height={44}
								className="rounded-full object-cover"
							/>
						)}
						<button
							type="button"
							onClick={() => {
								setMenuOpen(!menuOpen);
								setNotifOpen(false);
							}}
							className={`-right-0.5 -bottom-0.5 absolute h-4 w-4 rounded-full border-2 border-background ${STATUS_CONFIG[status].color} cursor-pointer`}
						/>
						{menuOpen && (
							<div className="absolute top-full right-0 z-50 mt-2 w-32 overflow-hidden rounded-md border border-white/10 bg-background shadow-lg">
								{(Object.keys(STATUS_CONFIG) as Status[]).map((s) => (
									<button
										key={s}
										type="button"
										onClick={() => {
											setStatus(s);
											setMenuOpen(false);
										}}
										className="flex w-full cursor-pointer items-center gap-2 px-3 py-2 text-xs normal-case transition-colors hover:bg-white/10"
									>
										<span
											className={`h-2.5 w-2.5 rounded-full ${STATUS_CONFIG[s].color}`}
										/>
										{STATUS_CONFIG[s].label}
									</button>
								))}
							</div>
						)}
					</div>
				</div>
			)}
		</header>
	);
};
