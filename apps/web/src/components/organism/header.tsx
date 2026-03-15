import { Bell, ChevronRight, User } from "lucide-react";
import { Tomorrow } from "next/font/google";
import Image from "next/image";
import type React from "react";
import { useState, useRef, useEffect } from "react";
import { useNotificationCount } from "@/hooks/use-notifications";

export const tomorrowSans = Tomorrow({
	weight: "500",
	variable: "--font-tomorrow",
	subsets: ["latin"],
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
}

export const Header: React.FC<HeaderProps> = ({ title, nickname, profilePic }) => {
	const { total: notificationCount } = useNotificationCount();
	const [status, setStatus] = useState<Status>("online");
	const [menuOpen, setMenuOpen] = useState(false);
	const menuRef = useRef<HTMLDivElement>(null);

	useEffect(() => {
		const handleClickOutside = (e: MouseEvent) => {
			if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
				setMenuOpen(false);
			}
		};
		document.addEventListener("mousedown", handleClickOutside);
		return () => document.removeEventListener("mousedown", handleClickOutside);
	}, []);

	return (
		<header
			className={`flex items-center justify-between border-b bg-background p-7 ${tomorrowSans.className} uppercase`}
		>
			<div className="flex items-center gap-2 text-2xl font-bold">
				{title}
			</div>
			{nickname && (
				<div className="flex items-center gap-4">
					<span className="text-lg font-bold">{nickname}</span>
					<div className="relative" ref={menuRef}>
						<button
							type="button"
							className="absolute -top-1 -right-1 z-10 flex h-5 w-5 cursor-pointer items-center justify-center rounded-full bg-background text-white"
						>
							<Bell className="h-3 w-3" />
							{notificationCount > 0 && (
								<span className="absolute -top-1 -right-1 flex h-3 w-3 items-center justify-center rounded-full bg-red-500 text-[7px] font-bold text-white">
									{notificationCount > 19 ? "19+" : notificationCount}
								</span>
							)}
						</button>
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
							onClick={() => setMenuOpen(!menuOpen)}
							className={`absolute -right-0.5 -bottom-0.5 h-4 w-4 rounded-full border-2 border-background ${STATUS_CONFIG[status].color} cursor-pointer`}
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
										<span className={`h-2.5 w-2.5 rounded-full ${STATUS_CONFIG[s].color}`} />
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
