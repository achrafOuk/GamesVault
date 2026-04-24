import { Handshake, Skull, Trophy } from "lucide-react";

interface ResultIconProps {
	won: boolean;
	isDraw: boolean;
}

export function ResultIcon({ won, isDraw }: ResultIconProps) {
	if (isDraw) return <Handshake className="h-5 w-5 text-purple-300" />;
	if (won) return <Trophy className="h-5 w-5 text-emerald-400" />;
	return <Skull className="h-5 w-5 text-red-400" />;
}
