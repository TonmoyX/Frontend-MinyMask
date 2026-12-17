"use client";

import { io, type Socket } from "socket.io-client";
import { API_URL } from "./api";
import { isAppActive, onAppActive } from "./app-active";

let socket: Socket | null = null;

/** One shared connection. Auth rides on the HttpOnly cookie (withCredentials). */
export function getSocket(): Socket {
  if (!socket) {
    socket = io(API_URL, { withCredentials: true, transports: ["websocket", "polling"], autoConnect: true });
    // Tell the server whether someone is really here (decides if the AI may answer for them)
    const report = () => void (socket?.connected && socket.emit("app:active", isAppActive()));
    socket.on("connect", report);
    onAppActive(report);
  }
  return socket;
}

/** Reconnect so the server re-reads the auth cookie (after login/logout). */
export function reconnectSocket() {
  if (!socket) return;
  socket.disconnect();
  socket.connect();
}
