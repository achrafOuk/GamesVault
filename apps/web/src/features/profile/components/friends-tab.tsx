import { Check, MessageSquare, ShieldBan, UserPlus, X } from "lucide-react";
import type React from "react";
import { useState } from "react";
import { Button } from "@/components/atoms/button";
import { Input } from "@/components/atoms/input";
import {
	Popover,
	PopoverContent,
	PopoverTrigger,
} from "@/components/atoms/popover";
import { ProfilePicture } from "@/components/atoms/profile-picture";
import type { User } from "@/features/dashboard/types";
import {
	useFriendsList,
	usePendingFriendsList,
} from "@/features/game/hooks/use-friend-list";
import { cn } from "@/lib/utils";

interface FriendListItemProps extends React.HTMLAttributes<HTMLDivElement> {
	friend: User;
	className?: string;
	variant?: "friend" | "search" | "pending";
	onAddFriend?: (userId: number) => void;
	onMessage?: (userId: number) => void;
	onBlock?: (userId: number) => void;
	onAccept?: (userId: number) => void;
	onDecline?: (userId: number) => void;
}

const FriendListItem: React.FC<FriendListItemProps> = ({
	friend,
	className,
	variant = "friend",
	onAddFriend,
	onMessage,
	onBlock,
	onAccept,
	onDecline,
	...props
}) => {
	return (
		<div
			{...props}
			className={cn(
				"flex w-full items-center justify-center gap-2 border border-white/10 bg-secondary/50 p-2 backdrop-blur-lg transition duration-500 hover:cursor-pointer hover:bg-secondary/30",
				className,
			)}
		>
			<ProfilePicture
				src={friend.profilePic || null}
				height={36}
				width={36}
				alt={`${friend.nickname} Profile Picture`}
			/>
			<div className="flex flex-col">
				<p className="text-xs">{friend.nickname || friend.firstName}</p>
				<p
					className={cn(
						"text-xs",
						friend.isOnline ? "text-green-500" : "text-gray-400",
					)}
				>
					{friend.isOnline ? "Online" : "Offline"}
				</p>
			</div>
			<div className="ml-auto flex gap-2 text-xs">
				{variant === "friend" && (
					<>
						<Button
							type="button"
							className="bg-blue-600/20 text-xs backdrop-blur-xl"
							onClick={() => onMessage?.(friend.id)}
						>
							<MessageSquare />
							Message
						</Button>
						{/* <Button
							className="bg-red-500/60 text-xs"
							type="button"
							onClick={() => onBlock?.(friend.id)}
						>
							<ShieldBan />
							Block
						</Button> */}
					</>
				)}
				{variant === "search" && (
					<Button
						type="button"
						className="bg-blue-600/20 text-xs backdrop-blur-xl"
						onClick={() => onAddFriend?.(friend.id)}
					>
						<UserPlus />
						Add
					</Button>
				)}
				{variant === "pending" && (
					<>
						<Button
							type="button"
							className="bg-green-500/20 text-green-500 text-xs backdrop-blur-xl hover:bg-green-500/40"
							onClick={() => onAccept?.(friend.id)}
						>
							<Check className="mr-1 h-4 w-4" />
							Accept
						</Button>
						<Button
							type="button"
							className="bg-red-500/20 text-red-500 text-xs backdrop-blur-xl hover:bg-red-500/40"
							onClick={() => onDecline?.(friend.id)}
						>
							<X className="mr-1 h-4 w-4" />
							Decline
						</Button>
					</>
				)}
			</div>
		</div>
	);
};

interface FriendsTabProps {
	c: any;
}

export const FriendsTab: React.FC<FriendsTabProps> = ({ c }) => {
	const [search, setSearch] = useState<string>("");

	const { acceptFriend, pendingFriendsListQuery, rejectFriend } =
		usePendingFriendsList();

	const {
		friends,
		friendsLoading,
		users,
		usersLoading,
		sendFriendRequest,
		deleteFriend,
		startChat,
	} = useFriendsList({
		searchQuery: search,
	});

	const onChangeText = (e: React.ChangeEvent<HTMLInputElement>) => {
		setSearch(e.target.value);
	};

	return (
		<div className="flex flex-col gap-4">
			<div className="flex flex-col gap-1">
				<div className="flex justify-between">
					<p className="flex items-center gap-1 text-sm">Friends List</p>
					<p>{friends?.length ?? 0}</p>
				</div>
				<Popover>
					<PopoverTrigger>
						<Input
							onChange={onChangeText}
							className="h-9 w-full rounded-none"
							placeholder="Search for friends..."
						/>
					</PopoverTrigger>
					<PopoverContent className="flex w-full max-w-svw items-center">
						<div className="flex w-full flex-col justify-center gap-2">
							{usersLoading && <p className="text-sm">No friends found.</p>}
							{users?.map((user) => (
								<FriendListItem
									className="w-full border-none bg-transparent"
									friend={user}
									key={user.id}
									variant="search"
									onAddFriend={() => sendFriendRequest(user.id)}
								/>
							))}
						</div>
					</PopoverContent>
				</Popover>
			</div>
			<div className="scrollbar flex max-h-75 flex-col gap-0.5 overflow-y-scroll pr-2">
				{pendingFriendsListQuery.data?.map((friend) => (
					<FriendListItem
						key={friend.id}
						friend={friend}
						variant="pending"
						onAccept={() => acceptFriend(friend.id)}
						onDecline={() => rejectFriend(friend.id)}
					/>
				))}
				{friends?.map((friend) => (
					<FriendListItem
						key={friend.id}
						friend={friend}
						onBlock={() => deleteFriend(friend.id)}
						onMessage={() => startChat(friend.id)}
					/>
				))}
				{(friendsLoading || pendingFriendsListQuery.isLoading) && (
					<p className="text-gray-400 text-sm">Loading friends...</p>
				)}
				{friends?.length === 0 && (
					<p className="text-gray-400 text-sm">No friends found.</p>
				)}
			</div>
		</div>
	);
};
