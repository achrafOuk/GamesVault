export const HistoryTabSkeleton = () => {
	return (
		<div className="flex animate-pulse flex-col gap-6 pt-4">
			{/* Header */}
			<div className="h-5 w-48 rounded bg-muted/50" />

			{/* Stat Cards Skeleton */}
			<div className="grid grid-cols-2 gap-4 md:grid-cols-4">
				{Array.from({ length: 4 }).map((_, idx) => (
					<div
						// biome-ignore lint/suspicious/noArrayIndexKey: <skeltons>
						key={idx}
						className="flex flex-col items-center justify-center gap-2 rounded-sm border bg-background/50 p-4"
					>
						<div className="h-5 w-5 rounded bg-muted/50" />
						<div className="h-6 w-12 rounded bg-muted/50" />
						<div className="h-3 w-16 rounded bg-muted/50" />
					</div>
				))}
			</div>

			{/* Match History Header */}
			<div className="h-5 w-32 rounded bg-muted/50" />

			{/* Match History Table Skeleton */}
			<div className="flex flex-col overflow-hidden rounded-sm border bg-background/30">
				<div className="grid grid-cols-4 border-b bg-background/50 p-3">
					<div className="h-4 w-12 rounded bg-muted/50" />
					<div className="h-4 w-12 rounded bg-muted/50" />
					<div className="h-4 w-12 rounded bg-muted/50" />
					<div className="h-4 w-12 rounded bg-muted/50" />
				</div>
				<div className="flex flex-col">
					{Array.from({ length: 5 }).map((_, idx) => (
						<div
							// biome-ignore lint/suspicious/noArrayIndexKey: <skeltons>
							key={idx}
							className="grid grid-cols-4 items-center border-white/5 border-b p-3"
						>
							<div className="h-4 w-20 rounded bg-muted/50" />
							<div className="h-5 w-16 rounded bg-muted/50" />
							<div className="h-4 w-12 rounded bg-muted/50" />
							<div className="h-4 w-12 rounded bg-muted/50" />
						</div>
					))}
				</div>
			</div>
		</div>
	);
};
