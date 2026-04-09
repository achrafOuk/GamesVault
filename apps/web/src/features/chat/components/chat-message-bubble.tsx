"use client";

export const ChatMessageBubble = ({
	text,
	time,
	isOwn = false,
}: {
	text: string;
	time: string;
	isOwn?: boolean;
}) => {
	return (
		<div className={`flex gap-2 ${isOwn ? "justify-end" : "justify-start"}`}>
			<div className="flex flex-col gap-1">
				<div
					className={`inline-block max-w-xs px-4 py-2 text-[11px] ${
						isOwn
							? "rounded-tl-lg rounded-br-lg rounded-bl-lg bg-[#1C2F8D] text-foreground"
							: "rounded-tr-lg rounded-br-lg rounded-bl-lg bg-white/10 text-muted-foreground"
					}`}
				>
					<div className="font-[400] text-base text-white md:text-base">
						{text}
					</div>
					<div className="flex items-center gap-2">
						<span className="mt-0.5 font-light text-[12px] text-muted-foreground">
							{time}
						</span>
					</div>
				</div>
			</div>
		</div>
	);
};
