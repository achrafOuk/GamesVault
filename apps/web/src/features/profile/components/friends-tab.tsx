import {
	Check,
	Search,
	Shield,
	ShieldOff,
	UserCheck,
	UserPlus,
	UserX,
	X,
} from "lucide-react";
import { Input } from "@/components/atoms/input";
import {
	Popover,
	PopoverContent,
	PopoverTrigger,
} from "@/components/atoms/popover";
import { ProfilePicture } from "@/components/atoms/profile-picture";
import type { Friend } from "@/features/dashboard/types";
import { useFriendsData } from "../hooks/use-friends-data";

export const FriendsTab = () => {
	const {
		friends,
		requests,
		blocked,
		isLoading,
		searchQuery,
		setSearchQuery,
		searchResults,
		searching,
		sendRequest,
		acceptRequest,
		rejectOrRemove,
		block,
		unblock,
	} = useFriendsData();

	if (isLoading || !friends || !requests || !blocked) {
		return (
			<section className="flex h-48 items-center justify-center rounded-xl border border-border bg-background/40">
				<div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
			</section>
		);
	}

	return (
		<section className="flex flex-col gap-6">
			{/* Search users */}
			<div className="rounded-md border border-border bg-white/5 p-4">
				<div className="flex flex-col gap-4">
					<label
						htmlFor="search-friend"
						className="font-medium text-foreground text-xs uppercase"
					>
						Search Users
					</label>
					<div className="relative">
						<Search className="-translate-y-1/2 pointer-events-none absolute top-1/2 left-3 h-4 w-4 text-muted-foreground" />
						<Popover>
							<PopoverTrigger>
								<Input
									id="search-friend"
									placeholder="Type a nickname to search..."
									value={searchQuery}
									onChange={(e) => setSearchQuery(e.target.value)}
									className="w-full pl-9 text-sm"
								/>
							</PopoverTrigger>
							<PopoverContent className="w-full border">
								{searchQuery.trim() && (
									<div className="scrollbar max-h-60 w-full divide-y divide-border overflow-y-scroll">
										{searching ? (
											<div className="flex items-center justify-center py-4">
												<div className="h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent" />
												<span className="ml-2 text-muted-foreground text-xs">
													Searching...
												</span>
											</div>
										) : searchResults === undefined ||
											searchResults.length === 0 ? (
											<p className="py-4 text-center text-muted-foreground text-xs">
												No users found
											</p>
										) : (
											searchResults.map((u) => {
												const isFriend = friends.some((f) => f.id === u.id);
												const isPending = requests.some((r) => r.id === u.id);
												const isBlockedUser = blocked.some(
													(b) => b.id === u.id,
												);

												return (
													<FriendCard
														key={u.id}
														user={u}
														subtitle={
															isFriend
																? "Already friends"
																: isPending
																	? "Request pending"
																	: isBlockedUser
																		? "Blocked"
																		: u.isOnline
																			? "Online"
																			: "Offline"
														}
														showOnlineIndicator={
															!isFriend && !isPending && !isBlockedUser
														}
													>
														{!isFriend && !isPending && !isBlockedUser && (
															<IconButton
																icon={<UserPlus className="h-3.5 w-3.5" />}
																label="Add Friend"
																color="green"
																onClick={() => sendRequest(u.id)}
															/>
														)}
														{isFriend && (
															<span className="flex items-center gap-1 text-[10px] text-green-400">
																<UserCheck className="h-3.5 w-3.5" /> Friends
															</span>
														)}
													</FriendCard>
												);
											})
										)}
									</div>
								)}
							</PopoverContent>
						</Popover>
					</div>
				</div>
			</div>

			{/* Pending requests */}
			{requests.length > 0 && (
				<FriendsSection title="Pending Requests" count={requests.length}>
					{requests.map((u) => (
						<FriendCard key={u.id} user={u} subtitle="wants to be your friend">
							<IconButton
								icon={<Check className="h-3.5 w-3.5" />}
								label="Accept"
								color="green"
								onClick={() => acceptRequest(u.id)}
							/>
							<IconButton
								icon={<X className="h-3.5 w-3.5" />}
								label="Reject"
								color="red"
								onClick={() => rejectOrRemove(u.id)}
							/>
						</FriendCard>
					))}
				</FriendsSection>
			)}

			{/* Friends list */}
			<FriendsSection title="Friends" count={friends.length}>
				{friends.length === 0 ? (
					<p className="py-6 text-center text-muted-foreground text-xs">
						No friends yet. Search for users above!
					</p>
				) : (
					friends.map((u) => (
						<FriendCard
							key={u.id}
							user={u}
							subtitle={u.isOnline ? "Online" : "Offline"}
							showOnlineIndicator
						>
							<IconButton
								icon={<Shield className="h-3.5 w-3.5" />}
								label="Block"
								color="red"
								onClick={() => block(u.id)}
							/>
							<IconButton
								icon={<UserX className="h-3.5 w-3.5" />}
								label="Remove"
								color="gray"
								onClick={() => rejectOrRemove(u.id)}
							/>
						</FriendCard>
					))
				)}
			</FriendsSection>

			{/* Blocked users */}
			<FriendsSection title="Blocked Users" count={blocked.length}>
				{blocked.length === 0 ? (
					<p className="py-6 text-center text-muted-foreground text-xs">
						No blocked users
					</p>
				) : (
					blocked.map((u) => (
						<FriendCard key={u.id} user={u} subtitle="Blocked">
							<IconButton
								icon={<ShieldOff className="h-3.5 w-3.5" />}
								label="Unblock"
								color="green"
								onClick={() => unblock(u.id)}
							/>
						</FriendCard>
					))
				)}
			</FriendsSection>
		</section>
	);
};

/* ─── Shared sub-components ─── */

const FriendsSection = ({
	title,
	count,
	children,
}: {
	title: string;
	count: number;
	children: React.ReactNode;
}) => (
	<div className="rounded-md border border-border bg-white/5">
		<div className="flex items-center justify-between border-border border-b px-5 py-3">
			<h3 className="font-semibold text-foreground text-xs uppercase tracking-wide">
				{title}
			</h3>
			<span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-primary/20 px-1.5 font-bold text-[10px] text-primary">
				{count}
			</span>
		</div>
		<div className="divide-y divide-border">{children}</div>
	</div>
);

interface FriendCardProps {
	user: Friend; // Accept any user type from API
	subtitle?: string;
	showOnlineIndicator?: boolean;
	children?: React.ReactNode;
}

const FriendCard = ({
	user,
	subtitle,
	showOnlineIndicator,
	children,
}: FriendCardProps) => {
	const username = user.nickname || `${user.firstName}_${user.lastName}`;

	return (
		<div className="flex items-center gap-4 px-5 py-3">
			<div className="relative">
				<ProfilePicture src={user.profilePic} height={36} width={36} />
				{showOnlineIndicator && user.isOnline && (
					<span className="absolute right-0 bottom-0 h-2.5 w-2.5 rounded-full border-2 border-background bg-green-500" />
				)}
			</div>
			<div className="flex flex-1 flex-col">
				<span className="font-medium text-foreground text-xs">{username}</span>
				{subtitle && (
					<span className="text-[10px] text-muted-foreground">{subtitle}</span>
				)}
			</div>
			<div className="flex items-center gap-1.5">{children}</div>
		</div>
	);
};

const IconButton = ({
	icon,
	label,
	color,
	onClick,
}: {
	icon: React.ReactNode;
	label: string;
	color: "green" | "red" | "gray";
	onClick: () => void;
}) => {
	const colors = {
		green: "bg-green-500/10 text-green-400 hover:bg-green-500/20",
		red: "bg-red-500/10 text-red-400 hover:bg-red-500/20",
		gray: "bg-white/5 text-muted-foreground hover:bg-white/10",
	};

	return (
		<button
			type="button"
			onClick={onClick}
			title={label}
			className={`flex items-center gap-1.5 rounded-md px-2.5 py-1.5 font-medium text-[10px] transition-colors ${colors[color]}`}
		>
			{icon}
			<span className="hidden md:inline">{label}</span>
		</button>
	);
};
