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
	// const { notifications, unreadCount, markAllAsRead } = useNotifications();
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

	useEffect(() => {
		const eventSource = new EventSource(
			`${process.env.NEXT_PUBLIC_SERVER_URL}/notifications/stream`,
			{
				withCredentials: true, // only if using cookies for auth
			} 
		);
		eventSource.onmessage = (event) => {
			console.log(event.data);
		};
		eventSource.onerror = (event) => {
			console.error(event);
		};
		return () => eventSource.close();
		}
	,[]);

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
						
					</div>
				</div>
			)}
		</header>
	);
};
