import { useParams } from "next/navigation";
import { UserHeader } from "./UserHeader";
import { CircleEllipsis } from "lucide-react";
import { ChatMessages } from "./ChatMessages";

export function ChatBody() {
	const param = useParams();
	const chatId = param.id as number | undefined;
	if (chatId) {
		return (
			<div className="flex flex-col gap-2 w-full">
				<UserHeader chatId={Number(chatId)} />
				<ChatMessages />
			</div>
		);
	}

	return (
		<section className="hidden w-3/4 h-full p-4 md:flex flex-col  items-center gap-4 justify-center">
			<p className="text-white text-2xl font-bold">
				Start a new chat from the friends list
			</p>
			<CircleEllipsis className="text-white text-4xl " />
		</section>
	);
}
