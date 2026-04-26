"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ProfilePicture } from "@/components/atoms/profile-picture";
import { cn } from "@/lib/utils";
import type { components } from "@/types/api";
import { timeAgo } from "@/utils/date-difference";

export function ContactItem({
	contact,
}: {
	contact: components["schemas"]["ContactResponseDto"];
}) {
	// console.log("contact:", contact);
	const param = useParams();
	const chatId = param.id as number | undefined;

	return (
		<Link
			href={`/chat/${contact.id}`}
			key={contact.id}
			className={cn(
				"flex flex-row items-center gap-2 p-2",
				Number(chatId) === Number(contact.id)
					? "cursor-default bg-primary/40 backdrop-blur-sm"
					: "hover:bg-white/10",
			)}
		>
			<div>
				<ProfilePicture
					height={56}
					width={56}
					src={contact.ProfilePic}
					alt={`${contact.firstName} ${contact.lastName} - profile picture`}
				/>
			</div>
			<div className="flex w-[calc(100%-56px)] flex-col gap-2">
				<p>
					{contact.firstName} {contact.lastName}
				</p>
				<p>{contact.last_message}</p>
			</div>

			<div className="flex w-[56px] flex-col gap-2">
				<p>{timeAgo(new Date(contact.sendAt || new Date()))}</p>
				<p>
					
					{contact.isRead != null && !contact.isRead && (
						<span className="h-[10px] w-[10px] rounded-full bg-red-500" />
					)}
				</p>
			</div>
		</Link>
	);
}
