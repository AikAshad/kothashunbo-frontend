import { io, Socket } from "socket.io-client";

const socket = io("https://kothashunbo-server.onrender.com");

export default socket;
