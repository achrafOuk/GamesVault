import { TrendingUp } from "lucide-react";
import { Section } from "@/features/dashboard/components/atoms/section";
import { SectionHeader } from "@/features/dashboard/components/atoms/section-header";
import { pixelify } from "@/features/dashboard/constants";
import type { components } from "@/types/api";

export type GameProfile = components["schemas"]["UserGameProfilePublicDto"];

interface LevelSectionProps {
	gameProfile: GameProfile;
}

export function LevelSection({ gameProfile }: LevelSectionProps) {
	const { level, xp, xpToNextLevel } = gameProfile;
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
							style={{ width: `${xpToNextLevel}%` }}
						/>
					</div>
					<p className="mt-1 text-gray-500 text-xs">
						{`${xp}/${xp * xpToNextLevel / 10}`} XP to next level
					</p>
				</div>
			</div>
		</Section>
	);
}
