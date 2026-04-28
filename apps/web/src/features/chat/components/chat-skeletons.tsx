import { cn } from "@/lib/utils";

const pulse = "animate-pulse bg-muted/60";

/** Placeholder rows for the contacts list (use inside the scrollable section; header + search stay visible). */
export function ContactsListSkeleton({ rows = 6 }: { rows?: number }) {
	return (
		<>
			{Array.from({ length: rows }, (_, i) => (
				<div
					// biome-ignore lint/suspicious/noArrayIndexKey: static placeholder rows
					key={i}
					className="flex flex-row items-center gap-2 p-2"
					aria-hidden
				>
					<div className={cn("h-14 w-14 shrink-0 rounded-full", pulse)} />
					<div className="flex min-w-0 w-[calc(100%-56px)] flex-col gap-2">
						<div className={cn("h-4 w-40 max-w-[70%] rounded", pulse)} />
						<div className={cn("h-3 w-full max-w-[90%] rounded", pulse)} />
					</div>
					<div className="flex w-14 shrink-0 flex-col items-end gap-2">
						<div className={cn("h-3 w-12 rounded", pulse)} />
						<div className={cn("h-2.5 w-2.5 rounded-full", pulse)} />
					</div>
				</div>
			))}
		</>
	);
}

/** Matches the loaded `UserHeader` row: avatar + name / @handle. */
export function UserHeaderSkeleton() {
	return (
		<div className="flex flex-row gap-2 border-white/10 border-b p-[1%]" aria-busy>
			<div className={cn("h-[70px] w-[70px] shrink-0 rounded-full", pulse)} />
			<section className="flex flex-col justify-center gap-2">
				<div className={cn("h-5 w-44 rounded", pulse)} />
				<div className={cn("h-4 w-28 rounded", pulse)} />
			</section>
		</div>
	);
}

function MessageBubbleSkeleton({ align }: { align: "left" | "right" }) {
	return (
		<div
			className={cn(
				"flex w-full flex-col",
				align === "right" ? "items-end" : "items-start",
			)}
		>
			<div
				className={cn(
					"max-w-[200px] space-y-2 rounded-xl p-4 py-3",
					align === "right" ? "rounded-tr-none bg-white/5" : "rounded-tl-none bg-white/5",
				)}
			>
				<div
					className={cn(
						"h-3 rounded",
						pulse,
						align === "right" ? "w-[140px]" : "w-[120px]",
					)}
				/>
				<div className={cn("h-3 rounded", pulse, "w-[90px]")} />
				<div className={cn("h-2.5 w-16 rounded", pulse)} />
			</div>
		</div>
	);
}

/** Matches the messages column + input footer in `ChatMessages`. */
export function ChatMessagesSkeleton() {
	return (
		<div aria-busy>
			<div className="scrollbar flex h-[72vh] max-h-[72vh] w-full flex-col gap-2 overflow-hidden p-2">
				<MessageBubbleSkeleton align="left" />
				<MessageBubbleSkeleton align="right" />
				<MessageBubbleSkeleton align="right" />
				<MessageBubbleSkeleton align="left" />
				<MessageBubbleSkeleton align="left" />
				<MessageBubbleSkeleton align="right" />
			</div>
			<div className="border-white/10 border-t p-2">
				<div
					className={cn(
						"mx-auto flex h-10 max-w-7xl items-center overflow-hidden rounded-xl",
					)}
				>
					<div className={cn("h-10 w-full flex-1 rounded-l-xl", pulse)} />
					<div className={cn("h-10 w-12 shrink-0 rounded-r-xl", pulse)} />
				</div>
			</div>
		</div>
	);
}
