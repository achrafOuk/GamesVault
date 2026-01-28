import {io, type Socket} from "socket.io-client";

class SocketService {
	private socket: Socket | null;
	private isConnected: boolean;

	constructor() {
		this.socket = null;
		this.isConnected = false;
	}

	public connect(route: string) {
		if (this.isConnected) return;
		this.socket = io(`${process.env.NEXT_PUBLIC_SOCKET_SERVER}/${route}`, {
			transports: ["websocket"],
			withCredentials: true,
		});
		this.socket.on("connect", () => {
			this.isConnected = true;
		});
	}

	// biome-ignore lint/suspicious/noExplicitAny: <callback>
	public addCallback(event: string, callback: (data: any) => void) {
		if (!this.socket) throw new Error("Socket is not connected");
		this.socket.on(event, callback);
	}

	// biome-ignore lint/suspicious/noExplicitAny: <callback>
	public removeCallback(event: string, callback: (data: any) => void) {
		if (!this.socket) throw new Error("Socket is not connected");
		this.socket.off(event, callback);
	}

	public isConnectedStatus() {
		return this.isConnected;
	}
}

export default new SocketService();
