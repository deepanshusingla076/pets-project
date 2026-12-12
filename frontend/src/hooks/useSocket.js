import { useEffect, useRef, useState, useCallback } from "react";
import { io } from "socket.io-client";

function resolveSocketUrl() {
  const explicit =
    import.meta.env.VITE_SOCKET_URL || import.meta.env.VITE_API_BASE_URL;
  if (explicit) return explicit;
  if (import.meta.env.DEV) return window.location.origin;
  return "http://localhost:5001";
}

/**
 * Custom hook for Socket.IO connection with JWT auth.
 */
export function useSocket() {
  const [isConnected, setIsConnected] = useState(false);
  const socketRef = useRef(null);

  useEffect(() => {
    const token = localStorage.getItem("petconnect_token");
    if (!token) return;

    const socket = io(resolveSocketUrl(), {
      auth: { token },
      transports: ["websocket", "polling"],
    });

    socket.on("connect", () => {
      setIsConnected(true);
    });

    socket.on("disconnect", () => {
      setIsConnected(false);
    });

    socket.on("connect_error", (err) => {
      console.warn("Socket connection error:", err.message);
      setIsConnected(false);
    });

    socketRef.current = socket;

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, []);

  const emit = useCallback((event, data) => {
    if (socketRef.current) {
      socketRef.current.emit(event, data);
    }
  }, []);

  const on = useCallback((event, handler) => {
    if (socketRef.current) {
      socketRef.current.on(event, handler);
      return () => socketRef.current?.off(event, handler);
    }
    return () => {};
  }, []);

  const off = useCallback((event, handler) => {
    if (socketRef.current) {
      socketRef.current.off(event, handler);
    }
  }, []);

  return {
    socket: socketRef.current,
    isConnected,
    emit,
    on,
    off,
  };
}
