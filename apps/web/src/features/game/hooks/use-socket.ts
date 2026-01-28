import {useSocketEvent} from "./use-socket-event";

/**
 * Legacy hook for backward compatibility
 * @deprecated Use useSocketEvent instead for better type safety and multiple namespace support
 */
// biome-ignore lint/suspicious/noExplicitAny: <callback>
export const useSocket = (
	namespace: string,
	eventName: string,
	callBack: (data: any) => void,
) => {
	useSocketEvent(namespace, eventName, callBack);
};

// Re-export new hooks
export { useSocketEvent, useSocketEmit, useSocketConnection } from "./use-socket-event";

