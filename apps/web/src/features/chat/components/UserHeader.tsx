import { ProfilePicture } from "@/components/atoms/profile-picture";
import { $api } from "@/utils/api";
import { UserHeaderSkeleton } from "./chat-skeletons";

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
	if (isLoading) return <UserHeaderSkeleton />;
	if (isError) return <div>Unexcpedted error</div>;
	console.log(chat);
	return (
		<div className="flex flex-row gap-2 border-white/10 border-b p-[1%]">
			<ProfilePicture
				src={chat?.profilePic}
				alt={chat?.firstName}
				className="h-[70px] w-[70px] rounded-full object-cover"
				height={70}
				width={70}
			/>
			<section className="flex flex-col justify-center gap-2">
				<p className="font-semibold text-lg">
					{chat?.firstName} {chat?.lastName}
				</p>
				<p className="text-sm text-white/50">@{chat?.nickname}</p>
			</section>
		</div>
	);
}
