import React, { useState, useRef, useEffect } from "react";
import { Send, Hash, ShieldCheck } from "lucide-react";
import { Message } from "../types";
import { cn } from "../lib/utils";
import socket from "../socket";

interface ChatBoxProps {
  messages: Message[];
  onSendMessage: (text: string) => void;
  disabled: boolean;
  roomId: string;
}

const ChatBox: React.FC<ChatBoxProps> = ({ messages, onSendMessage, disabled, roomId }) => {
  const [inputText, setInputText] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(scrollToBottom, [messages]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputText.trim() && !disabled) {
      onSendMessage(inputText);
      setInputText("");
    }
  };

  return (
    <div className="w-[320px] bg-[#0d0d0d] border-l border-neutral-900 flex flex-col h-full overflow-hidden">
      {/* Chat Header */}
      <div className="p-6 border-b border-neutral-900">
        <h2 className="text-xs uppercase tracking-[0.3em] font-bold text-neutral-500 mb-2">
          Collaborative Chat
        </h2>
        <div className="flex items-center justify-between">
          <p className="text-[10px] text-neutral-600 font-mono tracking-wider">#{roomId || "session"}</p>
          <div className="flex gap-1.5">
            <div className="w-1.5 h-1.5 rounded-full bg-neutral-800"></div>
            <div className="w-1.5 h-1.5 rounded-full bg-neutral-800"></div>
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_4px_#10b981]"></div>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-neutral-700 gap-4 opacity-50">
            <Hash size={32} strokeWidth={1} />
            <p className="text-[10px] uppercase font-bold tracking-[0.2em] max-w-[150px] text-center">
              Channel encrypted and ready for data transfer
            </p>
          </div>
        ) : (
          messages.map((msg) => (
            <div
              key={msg.id}
              className={cn(
                "flex flex-col gap-2 group",
                msg.sender === "me" ? "items-end" : "items-start"
              )}
            >
              <div className={cn(
                "flex justify-between items-center w-full px-1",
                msg.sender === "me" && "flex-row-reverse"
              )}>
                <span className="text-[10px] font-bold text-neutral-500 uppercase tracking-tighter">
                  {msg.sender === "me" ? "Me" : "Remote Peer"}
                </span>
                <span className="text-[9px] text-neutral-600 font-mono">
                  {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
              <div
                className={cn(
                  "p-4 rounded-2xl text-sm leading-relaxed font-light break-all border transition-all",
                  msg.sender === "me"
                    ? "bg-neutral-100 text-neutral-900 border-neutral-200 rounded-tr-none"
                    : "bg-neutral-900 text-neutral-300 border-neutral-800 rounded-tl-none"
                )}
              >
                {msg.text}
              </div>
            </div>
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="mt-auto p-6 bg-neutral-900/30 border-t border-neutral-900">
        <form onSubmit={handleSubmit} className="relative">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            disabled={disabled}
            placeholder="Write a message..."
            className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-neutral-600 placeholder:text-neutral-600 text-neutral-200 transition-all disabled:opacity-30"
          />
          <button
            type="submit"
            disabled={disabled || !inputText.trim()}
            className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center bg-neutral-100 rounded-lg hover:bg-white transition-all disabled:opacity-0 disabled:scale-90"
          >
            <div className="w-2 h-2 border-t-2 border-r-2 border-neutral-900 rotate-45 -translate-x-[1px] translate-y-[1px]"></div>
          </button>
        </form>
        <div className="mt-4 flex items-center justify-between">
          <div className="flex items-center gap-2 text-[10px] text-neutral-600 uppercase font-medium tracking-widest">
            <ShieldCheck size={12} className="text-emerald-500" />
            E2EE Active
          </div>
          <p className="text-[9px] text-neutral-800 font-mono">ID: {socket.id?.slice(0, 8)}</p>
        </div>
      </div>
    </div>
  );
};

export default ChatBox;
