import { Trophy } from "lucide-react";
import type React from "react";
import { useAchievements } from "../hooks/use-achievements";
import { AchievementsTabSkeleton } from "./achievements-tab-skeleton";

export interface AchievementsTabProps {
	userId: number;
}

export const AchievementsTab: React.FC<AchievementsTabProps> = ({ userId }) => {
	const { achievements, achievementsLoading } = useAchievements({ userId });

	if (achievementsLoading) {
		return <AchievementsTabSkeleton />;
	}

	return (
		<div className="flex flex-col gap-4 pt-4">
			<h3 className="flex items-center gap-2 font-bold uppercase">
				<Trophy className="text-amber-400" /> Achievements
			</h3>
			<div className="grid grid-cols-1 gap-2 sm:grid-cols-2 md:grid-cols-3">
				{achievements
					?.sort((a, b) => b.counter / b.condition - a.counter / a.condition)
					.map((achievement) => (
						<div
							className="flex min-w-40 gap-4 rounded-none border border-amber-500/20 bg-white/5 p-2 backdrop-blur-md"
							key={achievement.id}
						>
							<div className="flex h-16 w-16 shrink-0 items-center justify-center bg-amber-500/10">
								<Trophy className="h-8 w-8 text-amber-500" />
							</div>
							<div className="flex w-full flex-col gap-1">
								<p className="font-medium text-sm">{achievement.name}</p>
								<p className="text-[10px] text-muted-foreground">
									{achievement.details}
								</p>
								<div className="mt-auto w-full overflow-hidden rounded-full bg-gray-300/20">
									<div
										className="h-1.5 bg-amber-400 transition-all"
										style={{
											width: `${(achievement.counter / achievement.condition) * 100}%`,
										}}
									/>
								</div>
							</div>
						</div>
					))}
			</div>
		</div>
	);
};
