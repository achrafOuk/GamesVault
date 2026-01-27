import {useEffect} from "react";
import SocketService from "@/features/game/utils/socket-service";

// biome-ignore lint/suspicious/noExplicitAny: <callback>
export const useSocket = (
	namespace: string,
	eventName: string,
	callBack: (data: any) => void,
) => {
	useEffect(() => {
		SocketService.connect(namespace);
		SocketService.addCallback(eventName, callBack);

		return () => SocketService.removeCallback(eventName, callBack);
	}, [eventName, callBack, namespace]);
};
