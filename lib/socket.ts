import { io } from "socket.io-client";
import { API_URL } from "./api";

const socket = io(API_URL, {
  withCredentials: true,
  autoConnect: true,
  transports: ["websocket", "polling"], // Thử websocket trước
  reconnection: true,
  reconnectionAttempts: 5,
  reconnectionDelay: 1000,
});

socket.on("connect", () => {
  console.log("Connected to Server via Socket.io ✅ ID:", socket.id);
});

socket.on("connect_error", (err) => {
  console.error("Socket connection error ❌:", err.message);
});

export default socket;
