import type { ReactNode } from "react";

interface SectionProps {
	children: ReactNode;
}

export function Section({ children }: SectionProps) {
	return (
		<div className="rounded-md border border-amber-400/40 bg-white/5 p-5 backdrop-blur-sm">
			{children}
		</div>
	);
}
