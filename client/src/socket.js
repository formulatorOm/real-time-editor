import { io } from "socket.io-client";

let socket;

export const initSocket = () => {
  if (!socket) {
    socket = io(process.env.REACT_APP_SERVER_URL || "http://localhost:5001", {
      transports: ["websocket"],
    });
  }
  return socket;
};

export const getSocket = () => socket;
