import { MessageSquare, ShieldBan } from "lucide-react";
import { Button } from "@/components/atoms/button";
import { Input } from "@/components/atoms/input";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/atoms/popover";
import { ProfilePicture } from "@/components/atoms/profile-picture";

export interface FriendsTabProps {
	c: any;
}

export const FriendsTab = ({ c }: FriendsTabProps) => {
	return (
		<div className="flex flex-col gap-4">
			<div className="flex flex-col gap-1">
				<div className="flex justify-between">
					<p className="flex items-center gap-1 text-sm">Friends List</p>
					<p>8</p>
				</div>
				<Popover>
					<PopoverTrigger>
						<Input
							className="h-9 w-full rounded-none"
							placeholder="Search for friends..."
						/>
					</PopoverTrigger>
					<PopoverContent className="flex w-full max-w-svw items-center">
						<div className="flex flex-col justify-center gap-2">
							<p className="text-sm">No friends found.</p>
						</div>
						<div>{/* <FriendRequestItem user={} /> */}</div>
					</PopoverContent>
				</Popover>
			</div>
			<div className="scrollbar flex max-h-[300px] flex-col gap-2 overflow-y-scroll pr-2">
				{Array(8)
					.fill(null)
					.map((_, i) => (
						<div
							// biome-ignore lint/suspicious/noArrayIndexKey: <explanation>
							key={i}
							className="flex w-full items-center justify-center gap-2 rounded-sm border border-white/30 p-2"
						>
							<ProfilePicture
								src={null}
								height={36}
								width={36}
								alt="Friend Profile Picture"
							/>
							<div className="flex flex-col">
								<p className="text-xs">John Doe</p>
								<p className="text-green-500 text-xs">Online</p>
							</div>
							<div className="ml-auto flex gap-2 text-sm">
								<Button type="button">
									<MessageSquare />
								</Button>
								<Button type="button">
									<ShieldBan />
								</Button>
							</div>
						</div>
					))}
			</div>
		</div>
	);
};
