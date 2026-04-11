import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { pixelify } from "@/features/dashboard/constants";

interface SectionHeaderProps {
	icon: LucideIcon;
	title: string;
	extra?: ReactNode;
}

export function SectionHeader({ icon: Icon, title, extra }: SectionHeaderProps) {
	return (
		<div className="mb-3 flex items-center gap-2">
			<Icon className="h-5 w-5 text-amber-400" />
			<h2 className={`${pixelify.className} text-lg font-semibold uppercase text-white`}>
				{title}
			</h2>
			{extra}
		</div>
	);
}
