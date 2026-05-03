export interface Message {
  id: string;
  sender: "me" | "them";
  text: string;
  timestamp: number;
}

export type ConnectionStatus = "idle" | "joining" | "connecting" | "connected" | "disconnected" | "failed";

export interface User {
  socketId: string;
  username: string;
}

export type CallState = "idle" | "calling" | "receiving" | "in-call" | "declined";
