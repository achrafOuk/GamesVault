export const AchievementsTabSkeleton = () => {
	return (
		<div className="flex animate-pulse flex-col gap-4 pt-4">
			{/* Header */}
			<div className="h-5 w-40 rounded bg-muted/50" />

			{/* Achievement Cards Grid Skeleton */}
			<div className="grid grid-cols-1 gap-2 sm:grid-cols-2 md:grid-cols-3">
				{Array.from({ length: 6 }).map((_, idx) => (
					<div
						key={idx}
						className="flex min-w-40 gap-4 rounded-none border border-amber-500/20 bg-white/5 p-2 backdrop-blur-md"
					>
						<div className="flex h-16 w-16 shrink-0 items-center justify-center bg-amber-500/10">
							<div className="h-8 w-8 rounded bg-muted/50" />
						</div>
						<div className="flex w-full flex-col gap-1">
							<div className="h-4 w-24 rounded bg-muted/50" />
							<div className="h-3 w-full rounded bg-muted/50" />
							<div className="h-3 w-20 rounded bg-muted/50" />
							<div className="mt-auto w-full overflow-hidden rounded-full bg-gray-300/20">
								<div className="h-1.5 w-1/2 rounded bg-muted/50" />
							</div>
						</div>
					</div>
				))}
			</div>
		</div>
	);
};
