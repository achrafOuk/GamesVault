import { Users } from "lucide-react";
import Image from "next/image";
import {
	ACTIVITY_LABEL,
	pixelify,
	STATUS_COLOR,
	STATUS_ORDER,
} from "@/features/dashboard/constants";
import type { Friend } from "@/features/dashboard/types";
import { PROFILE_IMG_PLACEHOLDER } from "@/features/game/constants";
import { cn } from "@/lib/utils";

interface FriendsSidebarProps {
	friends: Friend[];
}

/** Right sidebar showing friends list sorted by online status with avatars and quotes */
export function FriendsSidebar({ friends }: FriendsSidebarProps) {
	const sorted = [...friends].sort(
		(a, b) => STATUS_ORDER[a.status] - STATUS_ORDER[b.status],
	);
	const onlineCount = friends.filter((f) => f.status !== "offline").length;

	return (
		<div className="flex w-60 shrink-0 flex-col rounded-sm border border-white/10 bg-white/5 max-lg:hidden">
			<div className="flex items-center gap-2 border-white/10 border-b p-4">
				<Users className="h-5 w-5 text-amber-400" />
				<h2 className={`${pixelify.className} font-semibold text-sm uppercase`}>
					Friends
				</h2>
				<span className="ml-auto text-gray-500 text-xs">
					{onlineCount} online
				</span>
			</div>
			<div className="scrollbar flex grow flex-col gap-1 overflow-y-auto p-2">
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
									src={
										friend.profilePic?.startsWith("https://")
											? friend.profilePic
											: PROFILE_IMG_PLACEHOLDER
									}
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
							<div className="min-w-0 grow">
								<div className="flex items-center gap-2">
									<p className="truncate font-medium text-sm">
										{friend.nickname}
									</p>
									<span
										className={cn(
											"text-[10px]",
											ACTIVITY_LABEL[friend.activity].color,
										)}
									>
										{friend.status !== "offline"
											? ACTIVITY_LABEL[friend.activity].text
											: ""}
									</span>
								</div>
								<p className="truncate text-gray-500 text-xs italic">
									&quot;{friend.quote}&quot;
								</p>
							</div>
						</div>
					))
				) : (
					<p className="p-4 text-center text-gray-500 text-sm">
						No friends yet
					</p>
				)}
			</div>
		</div>
	);
}
