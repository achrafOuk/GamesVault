export const ProfileHeaderSkeleton = () => {
	return (
		<div className="relative w-full animate-pulse rounded-sm border opacity-60">
			<div className="h-30 rounded-t-sm bg-muted/50 p-2" />
			<div className="relative grid grid-cols-2 justify-between gap-2 gap-y-4 bg-secondary p-5 pt-12 max-sm:grid-cols-1">
				<div className="-translate-y-1/2 absolute top-0 left-4 transform rounded-full border-4 border-secondary">
					<div className="h-16 w-16 rounded-full bg-muted" />
				</div>
				<div>
					<div className="flex items-center gap-4">
						<div className="h-6 w-32 rounded bg-muted" />
						<div className="h-5 w-24 rounded bg-muted" />
					</div>
					<div className="mt-2 h-4 w-48 rounded bg-muted" />
				</div>
				<div className="flex flex-col gap-2 opacity-80">
					<div className="mt-1 mb-1 flex justify-between">
						<div className="h-4 w-16 rounded bg-muted" />
						<div className="h-4 w-24 rounded bg-muted" />
					</div>
					<div className="h-1.5 w-full rounded bg-muted" />
				</div>
			</div>
		</div>
	);
};
