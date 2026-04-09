import { useEffect, useRef, useCallback, useMemo } from "react";
import { socketManager } from "@/utils/socket-manager";

/**
 * Enhanced socket hook that properly handles cleanup and multiple namespaces
 */
export function useSocketEvent<T>(
	namespace: string,
	event: string,
	callback: (data: T) => void,
	options?: { enabled?: boolean },
) {
	const { enabled = true } = options || {};
	// Use ref to ensure stable callback reference
	const callbackRef = useRef(callback);
	useEffect(() => {
		callbackRef.current = callback;
	}, [callback]);
	useEffect(() => {
		if (!enabled) return;
		// Connect to namespace (returns null if no auth token)
		const socket = socketManager.connect(namespace);
		if (!socket) return;
		// Stable callback wrapper
		const handler = (data: T) => {
			callbackRef.current(data);
		};
		// Add listener
		socketManager.on(namespace, event, handler);
		// Cleanup
		return () => {
			socketManager.off(namespace, event, handler);
		};
	}, [namespace, event, enabled]);
}
/**
 * Hook to emit socket events
 */
export function useSocketEmit<T>(namespace: string) {
	const emit = useCallback(
		(event: string, data?: T) => {
			socketManager.emit(namespace, event, data);
		},
		[namespace],
	);

	const isConnected = useCallback(
		() => socketManager.isConnected(namespace),
		[namespace],
	);

	return useMemo(
		() => ({
			emit,
			isConnected,
		}),
		[emit, isConnected],
	);
}
/**
 * Hook to manage socket connection lifecycle
 */
export function useSocketConnection(
	namespace: string,
	options?: { enabled?: boolean },
) {
	const { enabled = true } = options || {};
	useEffect(() => {
		if (!enabled) return;
		socketManager.connect(namespace);
		return () => {
			// Optionally disconnect when component unmounts
			// socketManager.disconnect(namespace);
		};
	}, [namespace, enabled]);
	return {
		isConnected: socketManager.isConnected(namespace),
		disconnect: () => socketManager.disconnect(namespace),
	};
}

export function joinRoomNamespace(namespace: string, room: string) {
	socketManager.joinRoom(namespace, room);
}

export function leaveRoomNamespace(namespace: string, room: string) {
	socketManager.leaveRoom(namespace, room);
}
