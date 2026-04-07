type PlaceholderTabProps = {
	label: string;
};

export const PlaceholderTab = ({ label }: PlaceholderTabProps) => (
	<section className="flex h-48 items-center justify-center rounded-xl border border-border bg-background/40">
		<p className="text-muted-foreground text-sm">{label} settings coming soon</p>
	</section>
);
