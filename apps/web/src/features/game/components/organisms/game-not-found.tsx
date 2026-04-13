import { useRouter } from "next/navigation";
import { Button } from "@/components/atoms/button";
import { pressStart2P } from "./game-over-overlay";

export function GameNotFound() {
	const router = useRouter();

	return (
		<div
			className={`absolute inset-0 z-50 flex flex-col items-center justify-center border border-red-500 bg-black/80 text-white ${pressStart2P.className}`}
		>
			<h2 className="mb-6 text-center text-lg text-red-500 leading-relaxed md:text-2xl 2xl:text-4xl">
				Game Not Found
			</h2>
			<p className="mb-8 max-w-md text-center text-gray-300 text-xs leading-loose md:text-sm">
				The room you are looking for does not exist or has already ended.
			</p>
			<Button variant="primary" onClick={() => router.push("/game")}>
				Back to Games
			</Button>
		</div>
	);
}
