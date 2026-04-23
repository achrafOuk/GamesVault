"use client";

import type { components } from "@/types/api";
import { $api } from "@/utils/api";
import { dateDifference } from "@/utils/date-difference";
import { CircleEllipsis } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";

function ContactItem({
	contact,
}: {
	contact: components["schemas"]["ContactResponseDto"];
}) {
	return (
		<Link
			href={`/chat/${contact.id}`}
			prefetch={false}
			key={contact.id}
			className="flex flex-row items-center gap-2 hover:bg-white/10 p-2 "
		>
			<div>
				{contact.ProfilePic ? (
					<Image
						src={contact.ProfilePic}
						alt={contact.firstName}
						width={100}
						height={100}
					/>
				) : (
					<img
						src="https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?fm=jpg&q=60&w=3000&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8Mnx8dXNlciUyMHByb2ZpbGV8ZW58MHx8MHx8fDA%3D"
						className="rounded-full object-cover w-[70px] "
						alt="Profile Picture"
					/>
				)}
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

function FriendsList() {
	const {
		data: contacts,
		isLoading,
		isError,
	} = $api.useQuery("get", "/chat/contacts");
	if (isLoading) return <div>Loading...</div>;
	if (isError) return <div>Error: {isError?.message}</div>;
	console.log(contacts);
	return (
		<aside className="w-1/4 h-full  p-4 flex flex-col  border-r border-white/10">
			<p className="text-white text-2xl font-bold">Messages</p>
			<section className="flex flex-col gap-2 max-h-[600px] overflow-y-auto">
				{contacts?.map((contact) => (
					<ContactItem key={contact.id} contact={contact} />
				))}

				{contacts?.map((contact) => (
					<ContactItem key={contact.id} contact={contact} />
				))}

				{contacts?.map((contact) => (
					<ContactItem key={contact.id} contact={contact} />
				))}

				{contacts?.map((contact) => (
					<ContactItem key={contact.id} contact={contact} />
				))}
			</section>
		</aside>
	);
}

function UserHeader({ chatId }: { chatId: number }) {
	const {
		data: chat,
		isLoading,
		isError,
	} = $api.useQuery("get", "/chat/contact/{chatId}", {
		params: {
			path: { chatId },
		},
	});
	if (isLoading) return <div>Loading...</div>;
	if (isError) return <div>Error: {isError?.message}</div>;
	console.log(chat);
	return (
		<div className="flex flex-row gap-2 p-[1%] border-b border-white/10">
			<img
				src="https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?fm=jpg&q=60&w=3000&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8Mnx8dXNlciUyMHByb2ZpbGV8ZW58MHx8MHx8fDA%3D"
				alt={chat?.firstName}
				className="w-[100px] h-[100px] rounded-full object-cover"
			/>
			<section className="flex flex-col gap-2 justify-center">
				<p>
					{chat?.firstName} {chat?.lastName}
				</p>
				<p>
					{chat?.firstName} {chat?.lastName}
				</p>
			</section>
		</div>
	);
}

function ChatMessages() {
	const param = useParams();
	const chatId = param.id as number | undefined;
	if (chatId) {
		// return <UserHeader chatId={Number(chatId)} />;
		return (
			<div className="flex flex-col gap-2 w-full">
				<UserHeader chatId={Number(chatId)} />
			</div>
		);
	}

	return (
		<section className="w-3/4 h-full  p-4 flex flex-col  items-center gap-4">
			<p className="text-white text-2xl font-bold">
				Start a new chat from the friends list
			</p>
			<CircleEllipsis className="text-white text-4xl " />
		</section>
	);
}

export function ChatComponent() {
	const param = useParams();
	const chatId = param.id as string | undefined;

	return (
		<main className="flex flex-row h-full">
			<FriendsList />
			<ChatMessages />
		</main>
	);
}
