import { io, type Socket } from "socket.io-client";
import { tokenStorage } from "@/lib/token";

/**
 * Enhanced Socket Manager that supports multiple namespaces simultaneously
 */
class SocketManager {
	private sockets: Map<string, Socket> = new Map();

	/**
	 * Connect to a socket namespace
	 */
	public connect(namespace: string): Socket | null {
		// Don't connect if there's no auth token
		const token = tokenStorage.get();
		if (!token) {
			return null;
		}

		// Return existing connection if already connected
		if (this.sockets.has(namespace)) {
			// biome-ignore lint/style/noNonNullAssertion: <sure>
			const socket = this.sockets.get(namespace)!;
			if (socket.connected) {
				return socket;
			}
		}
		// Create new connection
		const socket = io(`${process.env.NEXT_PUBLIC_SOCKET_SERVER}/${namespace}`, {
			transports: ["websocket"],
			withCredentials: true,
			auth: {
				token: tokenStorage.get(),
			},
			reconnection: true,
			reconnectionAttempts: 2,
			reconnectionDelay: 1000,
		});

		socket.on("connect", () => {
			////////console.log(`[Socket] Connected to namespace: ${namespace}`);
		});

		socket.on("disconnect", (reason) => {
			////////console.log(`[Socket] Disconnected from namespace: ${namespace}`, reason);
		});

		socket.on("connect_error", (error) => {
			console.error(
				`[Socket] Connection error in namespace: ${namespace}`,
				error,
			);
		});

		this.sockets.set(namespace, socket);
		return socket;
	}

	/**
	 * Get an existing socket connection
	 */
	public getSocket(namespace: string): Socket | null {
		return this.sockets.get(namespace) || null;
	}

	/**
	 * Disconnect from a specific namespace
	 */
	public disconnect(namespace: string) {
		const socket = this.sockets.get(namespace);
		if (socket) {
			socket.disconnect();
			this.sockets.delete(namespace);
			////////console.log(`[Socket] Disconnected and removed: ${namespace}`);
		}
	}

	/**
	 * Disconnect from all namespaces
	 */
	public disconnectAll() {
		for (const [namespace, socket] of this.sockets.entries()) {
			socket.disconnect();
			////////console.log(`[Socket] Disconnected: ${namespace}`);
		}
		this.sockets.clear();
	}

	/**
	 * Check if connected to a namespace
	 */
	public isConnected(namespace: string): boolean {
		const socket = this.sockets.get(namespace);
		return socket?.connected ?? false;
	}

	/**
	 * Add event listener to a namespace
	 */
	public on<T = any>(
		namespace: string,
		event: string,
		callback: (data: T) => void,
	) {
		const socket = this.getSocket(namespace);
		if (!socket) {
			console.warn(
				`[Socket] Cannot add listener: namespace ${namespace} not found`,
			);
			return;
		}
		socket.on(event, callback);
	}

	/**
	 * Remove event listener from a namespace
	 */
	public off<T = any>(
		namespace: string,
		event: string,
		callback: (data: T) => void,
	) {
		const socket = this.getSocket(namespace);
		if (!socket) return;
		socket.off(event, callback);
	}

	/**
	 * Emit event to a namespace
	 */
	public emit<T = any>(
		namespace: string,
		event: string,
		data?: any,
		reply?: (response: T) => void,
	) {
		const socket = this.getSocket(namespace);
		if (!socket || !socket.connected) {
			console.warn(
				`[Socket] Cannot emit: namespace ${namespace} not connected`,
			);
			return;
		}
		socket.emit(event, data, (response: T) => {
			reply?.(response);
		});
	}

	public joinRoom(namespace: string, room: string) {
		const socket = this.getSocket(namespace);
		if (!socket) {
			console.warn(
				`[Socket] Cannot join room: namespace ${namespace} not connected`,
			);
			return;
		}
		socket.emit("joinRoom", room);
	}

	public leaveRoom(namespace: string, room: string) {
		const socket = this.getSocket(namespace);
		if (!socket) {
			console.warn(
				`[Socket] Cannot leave room: namespace ${namespace} not connected`,
			);
			return;
		}
		socket.emit("leaveRoom", room);
	}
}

export const socketManager = new SocketManager();
