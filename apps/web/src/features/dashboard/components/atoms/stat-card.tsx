import type { LucideIcon } from "lucide-react";
import { tomorrowSans } from "@/components/organism/header";
import { cn } from "@/lib/utils";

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
				"flex cursor-pointer flex-col items-center justify-center gap-2 rounded-lg p-4 transition-all duration-200 hover:scale-105 hover:brightness-125",
				className || "bg-purple-900/30",
			)}
		>
			<Icon className={cn("h-5 w-5", iconColor)} />
			<p className={`${tomorrowSans.className} font-bold text-white text-xl`}>
				{value}
			</p>
			<p className={cn("text-xs", labelColor)}>{label}</p>
		</div>
	);
}
