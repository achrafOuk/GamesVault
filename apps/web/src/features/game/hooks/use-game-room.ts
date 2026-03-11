import { useQuery } from "@tanstack/react-query";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { InputManager } from "@/features/game/input/input-manager";
import { main } from "@/features/game/main";
import type { ControlDirection, MatchResults } from "@/features/game/types";
import { $api } from "@/utils/api";

interface UseGameRoomReturn {
	results: MatchResults | null;
	handleTouchDirection: (direction: ControlDirection | null) => void;
	handleShoot: (isPressed: boolean) => void;
}

export function useGameRoom(): UseGameRoomReturn {
	const params = useParams<{ roomId: string }>();
	const { roomId } = params;
	const initRef = useRef(false);
	const inputManagerRef = useRef<InputManager | null>(null);
	const { data: me } = useQuery($api.queryOptions("get", "/auth/me"));
	const [results, setResults] = useState<MatchResults | null>(null);
	const match = useQuery(
		$api.queryOptions("get", "/game/{matchId}", {
			params: {
				path: {
					matchId: 0,
				},
			},
		}),
	);

	useEffect(() => {
		if (!roomId || !me?.id || initRef.current || match.data || match.isLoading)
			return;
		initRef.current = true;
		const inputManager = new InputManager();
		inputManagerRef.current = inputManager;
		let cleanup: (() => void) | undefined;
		let disposed = false;

		void main(roomId, me.id, inputManager, setResults).then((stop) => {
			if (disposed) {
				stop();
				return;
			}
			cleanup = stop;
		});

		return () => {
			disposed = true;
			cleanup?.();
			inputManagerRef.current = null;
			initRef.current = false;
		};
	}, [roomId, me?.id, match.data, match.isLoading]);

	const handleTouchDirection = useCallback(
		(direction: ControlDirection | null) => {
			inputManagerRef.current?.setTouchDirections(direction);
		},
		[],
	);

	const handleShoot = useCallback((isPressed: boolean) => {
		inputManagerRef.current?.setTouchAction("kick", isPressed);
	}, []);

	return {
		results,
		handleTouchDirection,
		handleShoot,
	};
}