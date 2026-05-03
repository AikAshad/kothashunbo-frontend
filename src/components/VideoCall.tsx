import React, { useRef, useEffect } from "react";
import { Mic, MicOff, Video, VideoOff, PhoneOff, User, ShieldCheck, Activity, Settings, Users } from "lucide-react";
import { motion } from "motion/react";

interface VideoCallProps {
  localStream: MediaStream | null;
  remoteStream: MediaStream | null;
  isMuted: boolean;
  isCameraOff: boolean;
  onToggleMic: () => void;
  onToggleCamera: () => void;
  onEndCall: () => void;
  onStartCall: () => void;
  status: string;
  roomId: string; // Used as the peer's name
}

const VideoCall: React.FC<VideoCallProps> = ({
  localStream,
  remoteStream,
  isMuted,
  isCameraOff,
  onToggleMic,
  onToggleCamera,
  onEndCall,
  status,
  roomId,
}) => {
  const localVideoRef = useRef<HTMLVideoElement>(null);
  const remoteVideoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (localVideoRef.current && localStream) {
      localVideoRef.current.srcObject = localStream;
    }
  }, [localStream]);

  useEffect(() => {
    if (remoteVideoRef.current && remoteStream) {
      remoteVideoRef.current.srcObject = remoteStream;
    }
  }, [remoteStream]);

  return (
    <div className="relative w-full h-full bg-navy-950 overflow-hidden flex flex-col">
      {/* Remote Video (Primary) */}
      <div className="absolute inset-0 z-0 bg-navy-900 flex items-center justify-center">
        {remoteStream ? (
          <video
            ref={remoteVideoRef}
            autoPlay
            playsInline
            className="w-full h-full object-cover mirror"
          />
        ) : (
          <div className="flex flex-col items-center gap-8">
            <div className="relative">
              <div className="absolute inset-0 bg-brand-500/20 blur-[100px] rounded-full animate-pulse" />
              <div className="relative w-40 h-40 rounded-full border border-white/10 bg-white/5 backdrop-blur-3xl flex items-center justify-center">
                <User size={80} className="text-white/10" strokeWidth={1} />
              </div>
            </div>
            <div className="space-y-2 text-center">
              <h3 className="text-2xl font-display font-bold text-white tracking-tight">
                {status === "connected" ? `Streaming ${roomId}...` : `Connecting Line...`}
              </h3>
              <p className="text-[10px] font-bold text-navy-500 uppercase tracking-[0.5em] animate-pulse">
                Establishing P2P Tunnel
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Top Header Information Overlay */}
      <div className="relative z-10 p-8 flex items-start justify-between pointer-events-none">
        <div className="flex flex-col gap-3 pointer-events-auto">
          <div className="bg-navy-950/40 backdrop-blur-2xl border border-white/5 rounded-2xl p-4 flex items-center gap-4">
             <div className="w-10 h-10 rounded-xl brand-gradient flex items-center justify-center text-white shadow-lg shadow-brand-500/15">
              <ShieldCheck size={20} />
            </div>
            <div className="space-y-1">
              <p className="text-[9px] font-bold text-navy-400 uppercase tracking-widest leading-none">Secured Peer</p>
              <h4 className="text-sm font-display font-bold text-white tracking-tight uppercase italic">{roomId}</h4>
            </div>
          </div>

          <div className="flex items-center gap-4">
             <div className="bg-navy-950/40 backdrop-blur-2xl border border-white/5 rounded-full px-4 py-2 flex items-center gap-2">
               <span className={`w-1.5 h-1.5 rounded-full ${status === 'connected' ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]' : 'bg-brand-500 animate-pulse'}`} />
               <span className="text-[9px] font-bold text-white uppercase tracking-widest">{status}</span>
             </div>
             <div className="bg-navy-950/40 backdrop-blur-2xl border border-white/5 rounded-full px-4 py-2 flex items-center gap-2">
               <Activity size={12} className="text-navy-500" />
               <span className="text-[9px] font-bold text-white uppercase tracking-widest">0.4ms Latency</span>
             </div>
          </div>
        </div>

        <div className="flex items-center gap-4 pointer-events-auto">
          <button className="w-12 h-12 rounded-2xl bg-navy-950/40 backdrop-blur-2xl border border-white/5 flex items-center justify-center text-white/60 hover:text-white transition-all shadow-xl">
            <Users size={20} />
          </button>
          <button className="w-12 h-12 rounded-2xl bg-navy-950/40 backdrop-blur-2xl border border-white/5 flex items-center justify-center text-white/60 hover:text-white transition-all shadow-xl">
            <Settings size={20} />
          </button>
        </div>
      </div>

      {/* Bottom Controls Area */}
      <div className="absolute bottom-0 left-0 w-full p-8 flex items-end justify-between z-20 pointer-events-none">
        
        {/* Local Stream Overlay Container - Robust constraints */}
        <div className="w-[300px] h-[200px] relative pointer-events-auto">
          <div className="w-full h-full rounded-[2.5rem] bg-navy-950 border border-white/10 overflow-hidden shadow-2xl relative group">
             {localStream && !isCameraOff ? (
                <video
                  ref={localVideoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full h-full object-cover mirror"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center gap-3 bg-slate-900">
                  <VideoOff size={32} className="text-navy-800" strokeWidth={1} />
                  <p className="text-[9px] font-bold text-navy-600 uppercase tracking-widest">Video Muted</p>
                </div>
              )}
              
              <div className="absolute bottom-4 left-4 flex items-center gap-2 px-3 py-1.5 rounded-full bg-navy-950/80 backdrop-blur-md border border-white/5">
                <div className={`w-1.5 h-1.5 rounded-full ${isMuted ? 'bg-red-500' : 'bg-emerald-500'}`} />
                <span className="text-[9px] font-bold text-white uppercase tracking-widest leading-none">You (Node_Local)</span>
              </div>
          </div>
        </div>

        {/* Action Controls - Centered in remaining space but fixed via absolute to parent */}
        <div className="absolute left-1/2 -translate-x-1/2 bottom-8 pointer-events-auto">
          <div className="bg-navy-950/60 backdrop-blur-3xl border border-white/10 rounded-[2.5rem] p-3 flex items-center gap-4 shadow-2xl">
            <button
              onClick={onToggleMic}
              className={`w-14 h-14 rounded-full flex items-center justify-center transition-all ${
                isMuted 
                  ? "bg-red-500 text-white shadow-xl shadow-red-500/20" 
                  : "bg-white/5 text-white hover:bg-white/15 border border-white/5"
              }`}
            >
              {isMuted ? <MicOff size={22} /> : <Mic size={22} />}
            </button>
            
            <button
              onClick={onToggleCamera}
              className={`w-14 h-14 rounded-full flex items-center justify-center transition-all ${
                isCameraOff 
                  ? "bg-red-500 text-white shadow-xl shadow-red-500/20" 
                  : "bg-white/5 text-white hover:bg-white/15 border border-white/5"
              }`}
            >
              {isCameraOff ? <VideoOff size={22} /> : <Video size={22} />}
            </button>

            <div className="w-[1px] h-8 bg-white/10 mx-1" />
            
            <button
              onClick={onEndCall}
              className="px-8 h-14 rounded-full bg-red-500 hover:bg-red-600 text-white flex items-center justify-center gap-3 font-display font-bold uppercase tracking-widest text-[11px] shadow-xl shadow-red-500/20 transition-all active:scale-95"
            >
              <PhoneOff size={18} strokeWidth={2.5} />
              Terminate Call
            </button>
          </div>
        </div>

        {/* Right Corner Spacer to match left - hidden but for layout balance if needed */}
        <div className="w-[300px] hidden xl:block shrink-0" />
      </div>
    </div>
  );
};

export default VideoCall;
