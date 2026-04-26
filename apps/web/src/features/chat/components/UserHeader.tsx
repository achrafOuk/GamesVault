import { $api } from "@/utils/api";
import Link from "next/link";

export function UserHeader({ chatId }: { chatId: number }) {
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
				className="w-[70px] h-[70px] rounded-full object-cover"
			/>
			<section className="flex flex-col gap-2 justify-center">
				<Link href={`/profile/${chat?.id}`}>
					{chat?.firstName} {chat?.lastName}
				</Link>
				<p className="text-white/50 text-sm">@{chat?.nickname}</p>
			</section>
		</div>
	);
}
