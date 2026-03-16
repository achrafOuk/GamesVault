import { TrendingUp } from "lucide-react";
import { Section } from "@/features/dashboard/components/atoms/section";
import { SectionHeader } from "@/features/dashboard/components/atoms/section-header";
import { pixelify } from "@/features/dashboard/constants";

interface LevelSectionProps {
	level: number;
	xpCurrent: number;
}

export function LevelSection({ level, xpCurrent }: LevelSectionProps) {
	return (
		<Section>
			<SectionHeader icon={TrendingUp} title="Your Level" />
			<div className="flex items-center gap-4">
				<div className="flex h-16 w-16 items-center justify-center rounded-full border-2 border-amber-400 bg-amber-400/10">
					<span
						className={`${pixelify.className} font-bold text-2xl text-amber-400`}
					>
						{level}
					</span>
				</div>
				<div className="grow">
					<div className="mb-1 flex justify-between text-sm">
						<span className="text-gray-400">Level {level}</span>
						<span className="text-gray-400">Level {level + 1}</span>
					</div>
					<div className="h-3 w-full overflow-hidden rounded-full bg-white/5">
						<div
							className="h-full rounded-full bg-amber-400 transition-all"
							style={{ width: `${(xpCurrent / 10) * 100}%` }}
						/>
					</div>
					<p className="mt-1 text-gray-500 text-xs">
						{xpCurrent}/10 XP to next level
					</p>
				</div>
			</div>
		</Section>
	);
}
