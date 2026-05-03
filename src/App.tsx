import React, { useState, useEffect, useRef } from "react";
import socket from "./socket";
import { WebRTCManager } from "./webrtc";
import VideoCall from "./components/VideoCall";
import ChatBox from "./components/ChatBox";
import LandingPage from "./components/LandingPage";
import UserList from "./components/UserList";
import IncomingCallModal from "./components/IncomingCallModal";
import { Message, ConnectionStatus, User, CallState } from "./types";
import { Video, ShieldCheck, LogOut, Activity } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export default function App() {
  const [username, setUsername] = useState("");
  const [isRegistered, setIsRegistered] = useState(false);
  const [users, setUsers] = useState<User[]>([]);
  const [callState, setCallState] = useState<CallState>("idle");
  const [incomingCall, setIncomingCall] = useState<{ from: string; callerName: string; offer: RTCSessionDescriptionInit } | null>(null);
  const [targetPeer, setTargetPeer] = useState<User | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [status, setStatus] = useState<ConnectionStatus>("idle");
  const [isMuted, setIsMuted] = useState(false);
  const [isCameraOff, setIsCameraOff] = useState(false);
  
  const rtcRef = useRef<WebRTCManager | null>(null);
  const targetPeerRef = useRef<User | null>(null);

  useEffect(() => {
    targetPeerRef.current = targetPeer;
  }, [targetPeer]);

  useEffect(() => {
    rtcRef.current = new WebRTCManager(
      (stream) => setRemoteStream(stream),
      (msg) => {
        setMessages((prev) => [
          ...prev,
          { id: Math.random().toString(), sender: "them", text: msg, timestamp: Date.now() },
        ]);
      },
      (state) => {
        if (state === "connected") setStatus("connected");
        if (state === "connecting") setStatus("connecting");
        if (state === "disconnected" || state === "failed") {
          console.warn(`[WebRTC] Connection state: ${state}`);
          handleEndCall();
        }
      }
    );

    socket.on("update-user-list", (userList: User[]) => {
      setUsers(userList);
    });

    socket.on("call-failed", ({ message }) => {
      setErrorMessage(message);
      handleEndCall();
    });

    socket.on("connect_error", () => {
      setErrorMessage("Lost connection to signaling server. Reconnecting...");
      setStatus("failed");
    });

    socket.on("reconnect", () => {
      setErrorMessage(null);
      setStatus("idle");
    });

    socket.on("incoming-call", ({ from, callerName, offer }) => {
      setIncomingCall({ from, callerName, offer });
      setCallState("receiving");
    });

    socket.on("call-answered", async ({ answer, accepted }) => {
      if (accepted && answer) {
        setStatus("connecting");
        await rtcRef.current?.handleCallAnswered(answer);
        setCallState("in-call");
      } else {
        const peerName = targetPeerRef.current?.username || "The user";
        setErrorMessage(`${peerName} declined the call.`);
        handleEndCall();
      }
    });

    socket.on("ice-candidate", async ({ candidate }) => {
      await rtcRef.current?.handleIceCandidate(candidate);
    });

    socket.on("call-ended", () => {
      console.log("[Socket] Remote peer ended the call");
      handleEndCall();
    });

    return () => {
      socket.off("update-user-list");
      socket.off("call-failed");
      socket.off("connect_error");
      socket.off("reconnect");
      socket.off("incoming-call");
      socket.off("call-answered");
      socket.off("ice-candidate");
      socket.off("call-ended");
      rtcRef.current?.cleanup();
    };
  }, []);

  const handleLogin = (name: string) => {
    setUsername(name);
    setIsRegistered(true);
    socket.emit("register-user", name);
  };

  const handleStartCall = async (user: User) => {
    try {
      setCallState("calling");
      setTargetPeer(user);
      setStatus("joining");
      
      const stream = await rtcRef.current?.startLocalStream();
      setLocalStream(stream!);
      
      await rtcRef.current?.createOffer(user.socketId, username);
    } catch (error: any) {
      handleMediaError(error);
    }
  };

  const handleAcceptCall = async () => {
    if (!incomingCall) return;
    
    try {
      setCallState("in-call");
      setTargetPeer({ socketId: incomingCall.from, username: incomingCall.callerName });
      setStatus("connecting");
      
      const stream = await rtcRef.current?.startLocalStream();
      setLocalStream(stream!);
      
      await rtcRef.current?.handleIncomingCall(incomingCall.from, incomingCall.offer);
      setIncomingCall(null);
    } catch (error: any) {
      handleMediaError(error);
    }
  };

  const handleRejectCall = () => {
    if (incomingCall) {
      socket.emit("answer-call", { targetSocketId: incomingCall.from, accepted: false });
      setIncomingCall(null);
      setCallState("idle");
    }
  };

  const handleEndCall = () => {
    if (targetPeer) {
      socket.emit("end-call", { targetSocketId: targetPeer.socketId });
    }
    rtcRef.current?.cleanup();
    setLocalStream(null);
    setRemoteStream(null);
    setCallState("idle");
    setTargetPeer(null);
    setStatus("idle");
    setMessages([]);
  };

  const handleMediaError = (error: any) => {
    console.error("[Media Error]", error);
    setStatus("failed");
    setCallState("idle");

    const errorName = error.name || error.message;

    switch (errorName) {
      case "NotAllowedError":
      case "PermissionDeniedError":
      case "PERMISSION_DENIED":
        setErrorMessage("Camera/Microphone access was blocked. Please enable permissions in your browser settings.");
        break;
      case "NotFoundError":
      case "DevicesNotFoundError":
        setErrorMessage("No camera or microphone found on your device.");
        break;
      case "NotReadableError":
      case "TrackStartError":
        setErrorMessage("Your camera or microphone is already in use by another application.");
        break;
      case "OverconstrainedError":
      case "ConstraintNotSatisfiedError":
        setErrorMessage("Your device doesn't support the requested video quality.");
        break;
      default:
        setErrorMessage("Could not connect to your camera or microphone. Please check your setup.");
        break;
    }
  };

  const handleToggleMic = () => {
    if (localStream) {
      const audioTrack = localStream.getAudioTracks()[0];
      audioTrack.enabled = !audioTrack.enabled;
      setIsMuted(!audioTrack.enabled);
    }
  };

  const handleToggleCamera = () => {
    if (localStream) {
      const videoTrack = localStream.getVideoTracks()[0];
      videoTrack.enabled = !videoTrack.enabled;
      setIsCameraOff(!videoTrack.enabled);
    }
  };

  const handleSendMessage = (text: string) => {
    if (rtcRef.current?.sendMessage(text)) {
      setMessages((prev) => [
        ...prev,
        { id: Math.random().toString(), sender: "me", text, timestamp: Date.now() },
      ]);
    }
  };

  if (!isRegistered) {
    return <LandingPage onLogin={handleLogin} />;
  }

  if (callState === "in-call" || callState === "calling") {
    return (
      <main className="flex h-screen bg-navy-950 overflow-hidden relative">
        <VideoCall
          localStream={localStream}
          remoteStream={remoteStream}
          onToggleMic={handleToggleMic}
          onToggleCamera={handleToggleCamera}
          onEndCall={handleEndCall}
          onStartCall={() => {}} 
          status={status}
          roomId={targetPeer?.username || "Calling..."}
          isMuted={isMuted}
          isCameraOff={isCameraOff}
        />
        {status === "connected" && (
          <div className="w-[400px] border-l border-white/5 h-full bg-navy-900 overflow-hidden hidden xl:block shadow-2xl">
            <ChatBox
              messages={messages}
              onSendMessage={handleSendMessage}
              disabled={status !== "connected"}
              roomId={targetPeer?.username || ""}
            />
          </div>
        )}

        {callState === "calling" && status !== "connected" && (
          <div className="absolute inset-0 bg-navy-950/90 backdrop-blur-3xl z-[60] flex flex-col items-center justify-center p-6 text-center">
             <motion.div 
               initial={{ opacity: 0, scale: 0.9 }}
               animate={{ opacity: 1, scale: 1 }}
               className="space-y-12 flex flex-col items-center"
             >
               <div className="relative">
                 <div className="absolute inset-0 bg-brand-500/20 blur-3xl animate-pulse rounded-full" />
                 <div className="relative w-40 h-40 rounded-full bg-navy-900 border border-white/5 flex items-center justify-center text-brand-500/40">
                    <Video size={72} strokeWidth={1} />
                  </div>
              </div>
              <div className="space-y-4">
                <h2 className="text-5xl font-display font-bold tracking-tighter text-white capitalize italic">
                  Calling {targetPeer?.username}
                </h2>
                <div className="flex items-center justify-center gap-3">
                   <span className="flex h-2 w-2 rounded-full bg-brand-500 animate-pulse" />
                   <span className="text-[10px] font-bold text-brand-500 uppercase tracking-[0.5em]">Establishing Secure Line</span>
                </div>
              </div>
              <button
                onClick={handleEndCall}
                className="px-12 py-5 rounded-3xl bg-red-500 text-white font-display font-bold uppercase tracking-widest text-[11px] shadow-2xl shadow-red-500/20 hover:bg-red-600 transition-all active:scale-95"
              >
                Abort Connection
              </button>
            </motion.div>
          </div>
        )}
      </main>
    );
  }

  return (
    <div className="min-h-screen bg-navy-950 text-navy-100 font-sans selection:bg-brand-500/30">
      {/* Background Orbs */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-brand-500/5 blur-[120px]" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-indigo-500/5 blur-[120px]" />
      </div>

      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-navy-900 bg-navy-950/50 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-6 h-24 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 brand-gradient rounded-xl flex items-center justify-center text-white shadow-lg shadow-brand-500/20">
              <Video size={18} strokeWidth={2} />
            </div>
            <h1 className="font-display font-bold text-lg tracking-tight text-white uppercase italic">Kotha Shunbo</h1>
            {!socket.connected && (
              <span className="ml-4 px-2 py-0.5 rounded bg-red-500/10 border border-red-500/20 text-[8px] font-bold text-red-500 uppercase tracking-widest animate-pulse">
                Offline
              </span>
            )}
          </div>
          
          <div className="flex items-center gap-8">
            <div className="hidden sm:flex flex-col items-end">
              <span className="text-[9px] text-navy-500 uppercase font-bold tracking-widest leading-none mb-1">Authenticated</span>
              <span className="text-sm font-display font-semibold text-white tracking-tight uppercase">{username}</span>
            </div>
            <button 
              onClick={() => window.location.reload()}
              className="w-10 h-10 rounded-xl bg-navy-900 border border-navy-800 flex items-center justify-center text-navy-500 hover:bg-red-500/10 hover:text-red-500 hover:border-red-500/20 transition-all group"
            >
              <LogOut size={16} className="group-hover:-translate-x-1 transition-transform" />
            </button>
          </div>
        </div>
      </header>

      <main className="relative z-10 max-w-7xl mx-auto px-6 py-20 space-y-24">
        {/* Hero Section */}
        <div className="text-center space-y-8">
          <motion.h2 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-7xl font-display font-extrabold tracking-tight italic uppercase text-gradient leading-[0.9]"
          >
            Connect with <br /> the World
          </motion.h2>
          <p className="text-navy-400 font-medium text-lg leading-relaxed max-w-lg mx-auto">
            Experience high-fidelity calling with Bangladesh's most secure 
            communication engine. Start a conversation in seconds.
          </p>
        </div>

        <UserList
          users={users}
          currentUserSocketId={socket.id || null}
          onCallUser={handleStartCall}
        />

        {/* Global Security Panel */}
        <div className="pt-20 border-t border-navy-900 flex flex-col items-center gap-10">
           <div className="flex flex-wrap justify-center gap-12 text-[10px] font-bold text-navy-700 uppercase tracking-[0.4em]">
            <div className="flex items-center gap-3">
              <ShieldCheck size={14} className="text-brand-500/40" />
              End-to-End Encrypted
            </div>
            <div className="flex items-center gap-3">
              <div className="w-1.5 h-1.5 rounded-full bg-blue-500/30" />
              Global Mesh Protocol
            </div>
            <div className="flex items-center gap-3">
              <div className="w-1.5 h-1.5 rounded-full bg-brand-500/30" />
              Quantum Ready
            </div>
          </div>
        </div>
      </main>

      {callState === "receiving" && incomingCall && (
        <IncomingCallModal
          callerName={incomingCall.callerName}
          onAccept={handleAcceptCall}
          onReject={handleRejectCall}
        />
      )}

      {/* Global Toast Notifications */}
      <AnimatePresence>
        {errorMessage && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.1 } }}
            className="fixed bottom-12 left-1/2 -translate-x-1/2 z-[100] w-full max-w-sm px-6"
          >
            <div className="bg-navy-900 border border-white/10 p-6 rounded-[2.5rem] flex items-center gap-6 shadow-2xl">
              <div className="w-14 h-14 rounded-2xl bg-red-500 flex items-center justify-center text-white shrink-0 shadow-lg shadow-red-500/20">
                <Activity size={24} strokeWidth={2.5} />
              </div>
              <div className="space-y-1 overflow-hidden">
                <p className="text-[10px] font-bold text-red-500 uppercase tracking-[0.3em] leading-none mb-1">Peer Alert</p>
                <p className="text-sm font-display font-bold text-white leading-tight truncate">{errorMessage}</p>
                <button 
                  onClick={() => setErrorMessage(null)}
                  className="text-[9px] font-bold text-navy-500 uppercase tracking-widest hover:text-white transition-colors"
                >
                  Dismiss Signal
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
