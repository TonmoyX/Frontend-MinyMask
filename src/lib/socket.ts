"use client";

import { io, type Socket } from "socket.io-client";
import { API_URL, ownAccessToken } from "./api";
import { isAppActive, onAppActive } from "./app-active";

let socket: Socket | null = null;

/** One shared connection. Auth rides on the HttpOnly cookie (withCredentials), or on a token where the browser refuses it. */
export function getSocket(): Socket {
  if (!socket) {
    socket = io(API_URL, {
      withCredentials: true, transports: ["websocket", "polling"], autoConnect: true,
      auth: (cb) => void ownAccessToken().then((token) => cb(token ? { token } : {}), () => cb({})),
    });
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
