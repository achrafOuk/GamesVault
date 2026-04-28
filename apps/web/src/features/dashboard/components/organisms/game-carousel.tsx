import { ChevronLeft, ChevronRight, Gamepad2 } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { SectionHeader } from "@/features/dashboard/components/atoms/section-header";
import { GAME_KEYS, pixelify } from "@/features/dashboard/constants";
import { cn } from "@/lib/utils";

interface GameCarouselProps {
	selectedIndex: number;
	onSelect: (i: number) => void;
}

/** Scrollable game selector showing one game at a time with navigation arrows */
export function GameCarousel({ selectedIndex, onSelect }: GameCarouselProps) {
	const router = useRouter();
	const prev = () =>
		onSelect((selectedIndex - 1 + GAME_KEYS.length) % GAME_KEYS.length);
	const next = () => onSelect((selectedIndex + 1) % GAME_KEYS.length);
	const game = GAME_KEYS[selectedIndex];

	return (
		<div className="flex-1 rounded-md border border-purple-400/15 bg-purple-950/40 p-5">
			<SectionHeader icon={Gamepad2} title="Available Games" />
			<div className="relative">
				<button
					type="button"
					onClick={() => router.push("/game")}
					className="group relative h-80 w-full cursor-pointer overflow-hidden rounded-lg border border-purple-400/20 transition-colors hover:border-amber-400/50"
				>
					<Image
						src={game.img}
						alt={game.title}
						fill
						className="object-cover brightness-85 transition-all group-hover:brightness-99"
					/>
					<div className="absolute inset-0 flex items-end p-3">
						<p className={`${pixelify.className} font-bold text-lg`}>
							{game.title}
						</p>
					</div>
				</button>
				{GAME_KEYS.length > 1 && (
					<>
						<button
							type="button"
							onClick={prev}
							className="-translate-y-1/2 absolute top-1/2 left-2 z-10 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-black/50 text-white transition-colors hover:bg-black/70"
						>
							<ChevronLeft className="h-4 w-4" strokeWidth={3} />
						</button>
						<button
							type="button"
							onClick={next}
							className="-translate-y-1/2 absolute top-1/2 right-2 z-10 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-black/50 text-white transition-colors hover:bg-black/70"
						>
							<ChevronRight className="h-4 w-4" strokeWidth={3} />
						</button>
					</>
				)}
				<div className="mt-2 flex justify-center gap-1">
					{GAME_KEYS.map((g, i) => (
						<button
							key={g.key}
							type="button"
							onClick={() => onSelect(i)}
							className={cn(
								"h-1.5 rounded-full transition-all",
								i === selectedIndex ? "w-4 bg-amber-400" : "w-1.5 bg-white/20",
							)}
						/>
					))}
				</div>
			</div>
		</div>
	);
}
