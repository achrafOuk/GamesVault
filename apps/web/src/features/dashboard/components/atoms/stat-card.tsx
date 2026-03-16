import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { pixelify } from "@/features/dashboard/constants";

interface StatCardProps {
	icon: LucideIcon;
	value: string | number;
	label: string;
	className?: string;
	iconColor?: string;
	labelColor?: string;
}

export function StatCard({
	icon: Icon,
	value,
	label,
	className,
	iconColor = "text-amber-400",
	labelColor = "text-gray-400",
}: StatCardProps) {
	return (
		<div
			className={cn(
				"flex flex-col items-center justify-center gap-2 rounded-sm p-4",
				className || "bg-white/10",
			)}
		>
			<Icon className={cn("h-5 w-5", iconColor)} />
			<p className={`${pixelify.className} text-xl font-bold text-white`}>
				{value}
			</p>
			<p className={cn("text-xs", labelColor)}>{label}</p>
		</div>
	);
}
