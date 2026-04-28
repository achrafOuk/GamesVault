import { CircleEllipsis } from "lucide-react";
import { useParams } from "next/navigation";
import { ChatMessages } from "./ChatMessages";
import { UserHeader } from "./UserHeader";

export function ChatBody() {
	const param = useParams();
	const chatId = param.id as number | undefined;
	if (chatId) {
		return (
			<div className="flex w-full flex-col gap-2">
				<UserHeader chatId={Number(chatId)} />
				<ChatMessages />
			</div>
		);
	}

	return (
		<section className="hidden h-full w-3/4 flex-col items-center justify-center gap-4 p-4 md:flex">
			<p className="font-bold text-2xl text-white">
				Start a new chat from the friends list
			</p>
			<CircleEllipsis className="text-4xl text-white" />
		</section>
	);
}
