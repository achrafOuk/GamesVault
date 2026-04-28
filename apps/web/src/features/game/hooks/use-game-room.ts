import { useQuery } from "@tanstack/react-query";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { InputManager } from "@/features/game/input/input-manager";
import { main } from "@/features/game/main";
import type { ControlDirection, MatchResults } from "@/features/game/types";
import { $api } from "@/utils/api";

interface UseGameRoomOptions {
	enabled?: boolean;
}

interface UseGameRoomReturn {
	results: MatchResults | null;
	error: boolean;
	handleTouchDirection: (direction: ControlDirection | null) => void;
	handleShoot: (isPressed: boolean) => void;
}

export function useGameRoom(options?: UseGameRoomOptions): UseGameRoomReturn {
	const { enabled = true } = options ?? {};
	const params = useParams<{ roomId: string }>();
	const { roomId } = params;
	const initRef = useRef(false);
	const inputManagerRef = useRef<InputManager | null>(null);
	const { data: me } = useQuery($api.queryOptions("get", "/auth/me"));
	const [results, setResults] = useState<MatchResults | null>(null);
	const [error, setError] = useState(false);

	useEffect(() => {
		if (!enabled || !roomId || !me?.id || initRef.current) return;
		initRef.current = true;
		const inputManager = new InputManager();
		inputManagerRef.current = inputManager;
		let cleanup: (() => void) | undefined;
		let disposed = false;

		void main(roomId, me.id, inputManager, setResults, false, () => {
			if (!disposed) setError(true);
		}).then((stop) => {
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
	}, [enabled, roomId, me?.id]);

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
		error,
		handleTouchDirection,
		handleShoot,
	};
}

export function useSpectateRoom(): { results: MatchResults | null; error: boolean } {
	const params = useParams<{ roomId: string }>();
	const { roomId } = params;
	const initRef = useRef(false);
	const [results, setResults] = useState<MatchResults | null>(null);
	const [error, setError] = useState(false);

	useEffect(() => {
		if (!roomId || initRef.current) return;
		initRef.current = true;
		const inputManager = new InputManager();
		let cleanup: (() => void) | undefined;
		let disposed = false;

		void main(roomId, 0, inputManager, setResults, true, () => {
			if (!disposed) setError(true);
		}).then((stop) => {
			if (disposed) {
				stop();
				return;
			}
			cleanup = stop;
		});

		return () => {
			disposed = true;
			cleanup?.();
			initRef.current = false;
		};
	}, [roomId]);

	return { results, error };
}
