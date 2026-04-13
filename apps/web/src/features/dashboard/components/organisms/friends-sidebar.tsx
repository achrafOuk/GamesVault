import { Users, Search, UserPlus, Loader2, UserCheck, Bell } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { ProfilePicture } from "@/components/atoms/profile-picture";
import { Input } from "@/components/atoms/input";
import {
	pixelify,
	STATUS_COLOR,
	STATUS_ORDER,
} from "@/features/dashboard/constants";
import type { Friend } from "@/features/dashboard/types";
import type { FriendStatus } from "@/features/game/hooks/use-presence-sync";
import { cn } from "@/lib/utils";
import { tokenStorage } from "@/lib/token";
import { socketManager } from "@/utils/socket-manager";

interface FriendsSidebarProps {
	friends: Friend[];
	statusMap?: Record<number, FriendStatus>;
}

/** Right sidebar showing friends list sorted by online status with avatars and quotes */
export function FriendsSidebar({ friends, statusMap = {} }: FriendsSidebarProps) {
	const [searchQuery, setSearchQuery] = useState("");
	const [searchOpen, setSearchOpen] = useState(false);
	const [sentIds, setSentIds] = useState<Set<number>>(new Set());
	const searchRef = useRef<HTMLDivElement>(null);
	const searchResultsRef = useRef<HTMLDivElement>(null);
	const searchButtonRef = useRef<HTMLButtonElement>(null);

	useEffect(() => {
		if (!searchOpen) return;
		const handleClickOutside = (e: MouseEvent) => {
			const target = e.target as Node;
			if (
				searchRef.current && !searchRef.current.contains(target) &&
				searchButtonRef.current && !searchButtonRef.current.contains(target) &&
				(!searchResultsRef.current || !searchResultsRef.current.contains(target))
			) {
				setSearchOpen(false);
				setSearchQuery("");
			}
		};
		document.addEventListener("mousedown", handleClickOutside);
		return () => document.removeEventListener("mousedown", handleClickOutside);
	}, [searchOpen]);

	const friendsWithStatus = friends.map((f) => {
		const override = statusMap[f.id];
		if (!override) return f;
		return {
			...f,
			status: override,
		};
	});

	const sorted = [...friendsWithStatus].sort(
		(a, b) => STATUS_ORDER[a.status] - STATUS_ORDER[b.status],
	);
	const onlineCount = friendsWithStatus.filter((f) => f.status !== "offline").length;

	const friendIds = new Set(friends.map((f) => f.id));

	const { data: pendingSent } = useQuery({
		queryKey: ["friends-sent"],
		queryFn: async () => {
			const res = await fetch(`${process.env.NEXT_PUBLIC_SERVER_URL}/friends/sent`, {
				headers: { Authorization: `Bearer ${tokenStorage.get()}` },
			});
			if (!res.ok) return [];
			return res.json() as Promise<{ id: number }[]>;
		},
	});

	const pendingIds = new Set((pendingSent ?? []).map((u) => u.id));

	const { data: pendingReceived } = useQuery({
		queryKey: ["friends-pending"],
		queryFn: async () => {
			const res = await fetch(`${process.env.NEXT_PUBLIC_SERVER_URL}/friends/pending`, {
				headers: { Authorization: `Bearer ${tokenStorage.get()}` },
			});
			if (!res.ok) return [];
			return res.json() as Promise<{ id: number }[]>;
		},
	});

	const receivedIds = new Set((pendingReceived ?? []).map((u) => u.id));

	const { data: searchResults, isFetching: isSearching } = useQuery({
		queryKey: ["search-users", searchQuery],
		queryFn: async () => {
			const res = await fetch(
				`${process.env.NEXT_PUBLIC_SERVER_URL}/users/search?q=${encodeURIComponent(searchQuery)}`,
				{
					headers: {
						Authorization: `Bearer ${tokenStorage.get()}`,
					},
				},
			);
			if (!res.ok) return [];
			return res.json() as Promise<
				{ id: number; nickname: string; profilePic?: string; isOnline: boolean }[]
			>;
		},
		enabled: searchQuery.length >= 2,
	});

	const sendRequest = (friendId: number) => {
		setSentIds((prev) => new Set(prev).add(friendId));
		socketManager.emit("presence", "send_friend_request", { friendId });
	};

	const searchMatches = searchResults ?? [];

	return (
		<div className="flex shrink-0 flex-col rounded-xl border border-purple-400/15 bg-purple-950/40 w-14 lg:w-60">
			{/* Header — expanded */}
			<div className="hidden lg:flex items-center gap-2 border-purple-400/15 border-b p-4">
				<Users className="h-5 w-5 text-amber-400" />
				<h2 className={`${pixelify.className} font-semibold text-sm uppercase`}>
					Friends
				</h2>
				<span className="ml-auto text-gray-500 text-xs">
					{onlineCount} online
				</span>
				<button
					ref={searchButtonRef}
					type="button"
					onClick={() => {
						setSearchOpen(!searchOpen);
						if (searchOpen) setSearchQuery("");
					}}
					className={cn(
						"rounded-sm p-1 transition-colors cursor-pointer",
						searchOpen ? "text-amber-400 bg-white/10" : "text-gray-500 hover:text-gray-300",
					)}
				>
					<Search className="h-3.5 w-3.5" />
				</button>
			</div>
			{/* Header — collapsed */}
			<div className="flex lg:hidden justify-center border-purple-400/15 border-b py-3">
				<Users className="h-5 w-5 text-amber-400" />
			</div>
			{/* Search input — shown when search icon is clicked */}
			{searchOpen && (
				<div ref={searchRef} className="hidden lg:block px-3 py-3">
					<input
						type="text"
						placeholder="Search or add by nickname..."
						value={searchQuery}
						onChange={(e) => setSearchQuery(e.target.value)}
						className="w-full rounded-md bg-purple-900/60 border border-purple-400/20 px-3 h-9 text-sm text-foreground placeholder:text-purple-400/40 outline-none focus:border-purple-400/40"
						autoFocus
					/>
				</div>
			)}
			<div className="relative flex grow flex-col items-center lg:items-stretch gap-1 overflow-y-auto p-1 lg:p-2">
				{/* Search results — overlay */}
				{searchQuery.length >= 2 && (
					<div ref={searchResultsRef} className="absolute inset-0 z-10 hidden lg:flex flex-col p-2">
						<div className="rounded-md border border-purple-400/20 bg-purple-950 p-2">
						{isSearching ? (
							<div className="flex items-center justify-center gap-2 p-3 text-gray-500 text-xs">
								<Loader2 className="h-3 w-3 animate-spin" />
								Searching...
							</div>
						) : searchMatches.length > 0 ? (
							<>
								{searchMatches.map((user) => {
									const isFriend = friendIds.has(user.id);
									const isSentPending = pendingIds.has(user.id) || sentIds.has(user.id);
									const isReceivedPending = receivedIds.has(user.id);
									return (
										<div
											key={user.id}
											className="flex items-center gap-3 rounded-sm p-2 transition-colors hover:bg-purple-900/30"
										>
											<ProfilePicture
												src={user.profilePic}
												alt={user.nickname}
												width={32}
												height={32}
												className="rounded-full object-cover"
											/>
											<div className="min-w-0 grow">
												<p className="truncate font-medium text-sm">
													{user.nickname}
												</p>
											</div>
											{!isFriend && (
												isReceivedPending ? (
													<span className="shrink-0 rounded-sm p-1 text-amber-400" title="Sent you a request — check notifications">
														<Bell className="h-4 w-4" />
													</span>
												) : isSentPending ? (
													<span className="shrink-0 rounded-sm p-1 text-green-500" title="Request sent">
														<UserCheck className="h-4 w-4" />
													</span>
												) : (
													<button
														type="button"
														onClick={() => sendRequest(user.id)}
														className="shrink-0 rounded-sm p-1 transition-colors text-amber-400 hover:bg-white/10 cursor-pointer"
													>
														<UserPlus className="h-4 w-4" />
													</button>
												)
											)}
										</div>
									);
								})}
							</>
						) : (
							<p className="p-3 text-center text-gray-500 text-xs">
								User doesn't exist
							</p>
						)}
						</div>
					</div>
				)}

				{/* Friends list — blurred when searching */}
				<div className={cn("flex flex-col gap-1 transition-all", searchQuery.length >= 2 && "opacity-30 blur-[2px] pointer-events-none")}>
				{sorted.length > 0 ? (
					sorted.map((friend) => (
						<div
							key={friend.id}
							className={cn(
								"flex items-center rounded-sm transition-colors hover:bg-purple-900/30 gap-3 p-2 max-lg:justify-center max-lg:p-1.5",
								friend.status === "offline" && "opacity-50",
							)}
							title={friend.nickname}
						>
							<div className="relative shrink-0">
								<ProfilePicture
									src={friend.profilePic}
									alt={friend.nickname || "Friend Avatar"}
									width={36}
									height={36}
									className="rounded-full object-cover"
								/>
								<div
									className={cn(
										"-right-0.5 -bottom-0.5 absolute h-3 w-3 rounded-full border-2 border-background",
										STATUS_COLOR[friend.status],
									)}
								/>
							</div>
							<div className="min-w-0 grow hidden lg:block">
								<p className="truncate font-medium text-sm">
									{friend.nickname}
								</p>
								<p className="truncate text-gray-500 text-xs italic">
									&quot;{friend.quote}&quot;
								</p>
							</div>
						</div>
					))
				) : (
					<p className="p-4 text-center text-gray-500 text-sm hidden lg:block">
						No friends yet
					</p>
				)}
				</div>
			</div>
		</div>
	);
}
