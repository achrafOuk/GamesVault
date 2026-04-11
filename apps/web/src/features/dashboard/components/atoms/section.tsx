import type { ReactNode } from "react";

interface SectionProps {
	children: ReactNode;
}

export function Section({ children }: SectionProps) {
	return (
		<div className="rounded-xl border border-purple-400/15 bg-purple-950/40 p-5">
			{children}
		</div>
	);
}
