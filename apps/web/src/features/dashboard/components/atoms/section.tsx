import type { ReactNode } from "react";

interface SectionProps {
	children: ReactNode;
}

export function Section({ children }: SectionProps) {
	return (
		<div className="rounded-md border border-purple-400/20 bg-purple-950/40 p-5 backdrop-blur-sm">
			{children}
		</div>
	);
}
