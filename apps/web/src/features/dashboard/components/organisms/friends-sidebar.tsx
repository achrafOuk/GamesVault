import { Users } from "lucide-react";
import Image from "next/image";
import { cn } from "@/lib/utils";
import { PROFILE_IMG_PLACEHOLDER } from "@/features/game/constants";
import { ACTIVITY_LABEL, STATUS_COLOR, STATUS_ORDER, pixelify } from "@/features/dashboard/constants";
import type { Friend } from "@/features/dashboard/types";

interface FriendsSidebarProps {
	friends: Friend[];
}

/** Right sidebar showing friends list sorted by online status with avatars and quotes */
export function FriendsSidebar({ friends }: FriendsSidebarProps) {
	const sorted = [...friends].sort((a, b) => STATUS_ORDER[a.status] - STATUS_ORDER[b.status]);
	const onlineCount = friends.filter((f) => f.status !== "offline").length;

	return (
		<div className="flex w-60 shrink-0 flex-col rounded-sm border border-white/10 bg-white/5 max-lg:hidden">
			<div className="flex items-center gap-2 border-b border-white/10 p-4">
				<Users className="h-5 w-5 text-amber-400" />
				<h2 className={`${pixelify.className} text-sm font-semibold uppercase`}>
					Friends
				</h2>
				<span className="ml-auto text-xs text-gray-500">
					{onlineCount} online
				</span>
			</div>
			<div className="flex grow flex-col gap-1 overflow-y-auto p-2 scrollbar">
				{sorted.length > 0 ? (
					sorted.map((friend) => (
						<div
							key={friend.id}
							className={cn(
								"flex items-center gap-3 rounded-sm p-2 transition-colors hover:bg-white/5",
								friend.status === "offline" && "opacity-50",
							)}
						>
							<div className="relative shrink-0">
								<Image
									src={friend.profilePic || PROFILE_IMG_PLACEHOLDER}
									alt={friend.nickname}
									width={36}
									height={36}
									className="rounded-full object-cover"
								/>
								<div
									className={cn(
										"absolute -right-0.5 -bottom-0.5 h-3 w-3 rounded-full border-2 border-background",
										STATUS_COLOR[friend.status],
									)}
								/>
							</div>
							<div className="min-w-0 grow">
								<div className="flex items-center gap-2">
									<p className="truncate text-sm font-medium">
										{friend.nickname}
									</p>
									<span className={cn("text-[10px]", ACTIVITY_LABEL[friend.activity].color)}>
										{friend.status !== "offline"
											? ACTIVITY_LABEL[friend.activity].text
											: ""}
									</span>
								</div>
								<p className="truncate text-xs text-gray-500 italic">
									&quot;{friend.quote}&quot;
								</p>
							</div>
						</div>
					))
				) : (
					<p className="p-4 text-center text-sm text-gray-500">
						No friends yet
					</p>
				)}
			</div>
		</div>
	);
}
