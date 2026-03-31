import type { ReactNode } from "react";

interface SectionProps {
	children: ReactNode;
}

export function Section({ children }: SectionProps) {
	return (
		<div className="rounded-sm border border-white/10 bg-white/5 p-5">
			{children}
		</div>
	);
}
