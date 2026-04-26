"use client";
import { cn } from "@/lib/utils";
import type { components } from "@/types/api";
import { dateDifference } from "@/utils/date-difference";
import Link from "next/link";
import { useParams } from "next/navigation";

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
				`flex flex-row items-center gap-2 p-2 cu`,
				Number(chatId) === Number(contact.id)
					? "bg-primary cursor-default"
					: "hover:bg-white/10",
			)}
		>
			{contact.id}
			<div>
				<img
					src="https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?fm=jpg&q=60&w=3000&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8Mnx8dXNlciUyMHByb2ZpbGV8ZW58MHx8MHx8fDA%3D"
					className="rounded-full object-cover w-[70px] "
					alt="Profile Picture"
				/>
			</div>
			<div className="flex flex-col gap-2 w-[calc(100%-56px)]">
				<p>
					{contact.firstName} {contact.lastName}
				</p>
				<p>{contact.last_message}</p>
			</div>

			<div className="flex flex-col gap-2 w-[56px]">
				<p>{dateDifference(new Date(contact.sendAt || new Date()))}</p>
				<p>
					{contact.isRead != null && !contact.isRead && (
						<span className=" rounded-full w-[10px] h-[10px] bg-red-500"></span>
					)}
				</p>
			</div>
		</Link>
	);
}
