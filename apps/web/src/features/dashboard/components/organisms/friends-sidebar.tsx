import { Users, Search, UserPlus, Check, Loader2 } from "lucide-react";
import { useState } from "react";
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
	const [sentIds, setSentIds] = useState<Set<number>>(new Set());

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
			</div>
			{/* Header — collapsed */}
			<div className="flex lg:hidden justify-center border-purple-400/15 border-b py-3">
				<Users className="h-5 w-5 text-amber-400" />
			</div>
			{/* Search — expanded only */}
			<div className="hidden lg:block border-purple-400/15 border-b px-3 py-3">
				<div className="relative w-full">
					<Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />
					<Input
						type="text"
						placeholder="Search or add by nickname..."
						value={searchQuery}
						onChange={(e) => setSearchQuery(e.target.value)}
						className="pl-9 h-9 w-full text-sm"
					/>
				</div>
			</div>
			<div className="relative flex grow flex-col items-center lg:items-stretch gap-1 overflow-y-auto p-1 lg:p-2">
				{/* Search results — overlay */}
				{searchQuery.length >= 2 && (
					<div className="absolute inset-0 z-10 hidden lg:flex flex-col p-2">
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
									const alreadySent = sentIds.has(user.id);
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
												<button
													type="button"
													disabled={alreadySent}
													onClick={() => sendRequest(user.id)}
													className={cn(
														"shrink-0 rounded-sm p-1 transition-colors",
														alreadySent
															? "text-green-500 cursor-default"
															: "text-amber-400 hover:bg-white/10 cursor-pointer",
													)}
												>
													{alreadySent ? (
														<Check className="h-4 w-4" />
													) : (
														<UserPlus className="h-4 w-4" />
													)}
												</button>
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
