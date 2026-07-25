import { io, Socket } from "socket.io-client";

/**
 * Singleton Socket.io client instance.
 * Using autoConnect: false so we manually control when to connect (after user login).
 */
let socket: Socket | null = null;

export const getSocket = (): Socket => {
  if (!socket) {
    socket = io(
      process.env.NEXT_PUBLIC_SOCKET_URL || "http://localhost:5001",
      {
        withCredentials: true, // Automatically attaches httpOnly JWT cookie
        autoConnect: false,    // Manually connect when user is authenticated
        transports: ["websocket", "polling"],
      }
    );
  }
  return socket;
};

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};
