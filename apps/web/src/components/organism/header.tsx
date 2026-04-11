
import { Bell, Check, X, Pencil } from "lucide-react";
import { Pixelify_Sans, Tomorrow } from "next/font/google";
import Image from "next/image";
import type React from "react";
import { useEffect, useRef, useState } from "react";
import { useNotifications } from "@/hooks/use-notifications";
import { socketManager } from "@/utils/socket-manager";
import { profileService } from "@/services/profile.service";
import { useQueryClient } from "@tanstack/react-query";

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
	quote?: string;
	profilePic?: string | null;
	level?: number;
	userId?: number;
}

export const Header: React.FC<HeaderProps> = ({
	title,
	nickname,
	quote,
	profilePic,
	// level,
	userId,
}) => {
	const queryClient = useQueryClient();
	const { notifications, unreadCount, markAllAsRead } = useNotifications();
	const [status, setStatus] = useState<Status>("online");
	const [menuOpen, setMenuOpen] = useState(false);
	const [notifOpen, setNotifOpen] = useState(false);
	const [nicknamePopupOpen, setNicknamePopupOpen] = useState(false);
	const [editNickname, setEditNickname] = useState(nickname ?? "");
	const [editQuote, setEditQuote] = useState(quote ?? "");
	const [saving, setSaving] = useState(false);
	const [error, setError] = useState("");
	const [resolvedRequests, setResolvedRequests] = useState<
		Record<number, "accepted" | "declined">
	>({});
	const [dismissedIds, setDismissedIds] = useState<Set<number>>(new Set());
	const menuRef = useRef<HTMLDivElement>(null);
	const nicknameRef = useRef<HTMLDivElement>(null);

	const dismissResolved = () => {
		const resolvedIds = Object.keys(resolvedRequests).map(Number);
		if (resolvedIds.length > 0) {
			setDismissedIds((prev) => {
				const next = new Set(prev);
				for (const id of resolvedIds) next.add(id);
				return next;
			});
			setResolvedRequests({});
		}
	};

	useEffect(() => {
		setEditNickname(nickname ?? "");
	}, [nickname]);

	useEffect(() => {
		setEditQuote(quote ?? "");
	}, [quote]);

	useEffect(() => {
		const handleClickOutside = (e: MouseEvent) => {
			if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
				setMenuOpen(false);
				setNotifOpen(false);
				dismissResolved();
			}
			if (nicknameRef.current && !nicknameRef.current.contains(e.target as Node)) {
				setNicknamePopupOpen(false);
				setError("");
			}
		};
		document.addEventListener("mousedown", handleClickOutside);
		return () => document.removeEventListener("mousedown", handleClickOutside);
	}, [resolvedRequests]);

	const handleSaveProfile = async () => {
		if (!userId) return;
		setSaving(true);
		setError("");
		try {
			await profileService.updateProfile(userId, {
				nickname: editNickname,
				quote: editQuote,
			});
			queryClient.invalidateQueries({ queryKey: ["get", "/auth/me"] });
			setNicknamePopupOpen(false);
		} catch (err) {
			setError(err instanceof Error ? err.message : "Failed to save");
		} finally {
			setSaving(false);
		}
	};

	return (
		<header
			className={`sticky top-0 flex items-center justify-between border-white/10 border-b p-7 ${tomorrowSans.className} z-1000 bg-background/10 uppercase backdrop-blur-md`}
		>
			<div className="flex items-center gap-2 text-xl">{title}</div>
			{nickname && (
				<div className="flex items-center gap-2">
					<div className="relative" ref={nicknameRef}>
						<button
							type="button"
							onClick={() => {
								setNicknamePopupOpen(!nicknamePopupOpen);
								setMenuOpen(false);
								setNotifOpen(false);
								setError("");
							}}
							className={`${pixelify.className} cursor-pointer rounded-full bg-white/10 px-4 py-1.5 font-bold text-sm transition-colors hover:bg-white/20`}
						>
							{nickname}
						</button>
						{nicknamePopupOpen && (
							<div className="absolute top-full right-0 z-50 mt-2 w-64 overflow-hidden rounded-md border border-white/10 bg-background p-4 shadow-lg">
								<div className="mb-3 flex items-center gap-2">
									<Pencil className="h-3.5 w-3.5 text-muted-foreground" />
									<span className="font-semibold text-muted-foreground text-xs normal-case">
										Edit Profile
									</span>
								</div>
								<label className="mb-1 block text-muted-foreground text-xs normal-case">
									Nickname
								</label>
								<input
									type="text"
									value={editNickname}
									onChange={(e) => setEditNickname(e.target.value)}
									maxLength={50}
									className="mb-3 w-full rounded border border-white/10 bg-white/5 px-3 py-1.5 text-sm text-foreground normal-case outline-none focus:border-white/30"
								/>
								<label className="mb-1 block text-muted-foreground text-xs normal-case">
									Quote
								</label>
								<input
									type="text"
									value={editQuote}
									onChange={(e) => setEditQuote(e.target.value)}
									maxLength={200}
									placeholder="Set your quote..."
									className="mb-3 w-full rounded border border-white/10 bg-white/5 px-3 py-1.5 text-sm text-foreground normal-case outline-none focus:border-white/30"
								/>
								{error && (
									<p className="mb-2 text-red-400 text-xs normal-case">{error}</p>
								)}
								<button
									type="button"
									onClick={handleSaveProfile}
									disabled={saving}
									className="w-full cursor-pointer rounded bg-white/10 py-1.5 text-xs font-semibold normal-case transition-colors hover:bg-white/20 disabled:opacity-50"
								>
									{saving ? "Saving..." : "Save"}
								</button>
							</div>
						)}
					</div>
					<div className="relative" ref={menuRef}>
						<button
							type="button"
							onClick={() => {
								if (!notifOpen) markAllAsRead();
								else dismissResolved();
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
										onClick={() => {
											setNotifOpen(false);
											dismissResolved();
										}}
										className="cursor-pointer text-[14px] text-muted-foreground normal-case transition-colors hover:text-foreground"
									>
										x
									</button>
								</div>
								<div className="scrollbar max-h-64 overflow-y-auto">
									{(() => {
										const visible = notifications.filter((notif) => {
											if (dismissedIds.has(notif.id)) return false;
											if (resolvedRequests[notif.id]) return true;
											const isActionable =
												notif.type === "friend_request" &&
												notif.relatedUserId != null;
											return isActionable || !notif.isRead;
										});
										return visible.length === 0 ? (
										<p className="p-4 text-center text-muted-foreground text-sm normal-case">
											No notifications yet :(
										</p>
									) : (
										visible.map((notif) => {
												const resolved = resolvedRequests[notif.id];
												const senderMatch = notif.message.match(/from "(.+)"/);
												const senderName = senderMatch?.[1] ?? "someone";

												if (resolved) {
													return (
														<div
															key={notif.id}
															className={`border-white/5 border-b px-4 py-3 text-sm normal-case ${
																resolved === "accepted"
																	? "text-green-400"
																	: "text-red-400"
															}`}
														>
															Request from {senderName} {resolved}
														</div>
													);
												}

												const isFriendRequest =
													notif.type === "friend_request" &&
													notif.relatedUserId != null;

												return (
													<div
														key={notif.id}
														className="border-white/5 border-b px-4 py-3 text-foreground text-sm normal-case transition-colors hover:bg-white/5"
													>
														<p>{notif.message}</p>
														{isFriendRequest && (
															<div className="mt-2 flex gap-2">
																<button
																	type="button"
																	onClick={() => {
																		socketManager.emit(
																			"presence",
																			"accept_friend_request",
																			{ userId: notif.relatedUserId! },
																		);
																		setResolvedRequests((prev) => ({
																			...prev,
																			[notif.id]: "accepted",
																		}));
																	}}
																	className="flex cursor-pointer items-center gap-1 rounded-sm bg-green-600 px-3 py-1 text-xs text-white transition-colors hover:bg-green-500"
																>
																	<Check className="h-3 w-3" />
																	Accept
																</button>
																<button
																	type="button"
																	onClick={() => {
																		socketManager.emit(
																			"presence",
																			"reject_friend_request",
																			{ userId: notif.relatedUserId! },
																		);
																		setResolvedRequests((prev) => ({
																			...prev,
																			[notif.id]: "declined",
																		}));
																	}}
																	className="flex cursor-pointer items-center gap-1 rounded-sm bg-red-600 px-3 py-1 text-xs text-white transition-colors hover:bg-red-500"
																>
																	<X className="h-3 w-3" />
																	Decline
																</button>
															</div>
														)}
													</div>
												);
											})
									);
									})()}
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
											socketManager.emit("presence", "status_change", { status: s });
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
