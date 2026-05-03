import React from "react";
import { Phone, PhoneOff, User, Shield } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface IncomingCallModalProps {
  callerName: string;
  onAccept: () => void;
  onReject: () => void;
}

const IncomingCallModal: React.FC<IncomingCallModalProps> = ({ callerName, onAccept, onReject }) => {
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
      {/* Backdrop */}
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="absolute inset-0 bg-navy-950/90 backdrop-blur-2xl"
      />
      
      {/* Modal Content */}
      <motion.div 
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 20 }}
        className="relative w-full max-w-sm bg-navy-900 border border-white/10 rounded-[3rem] p-12 text-center space-y-12 shadow-2xl"
      >
        <div className="space-y-8">
          <div className="relative inline-block">
            {/* Animated Rings */}
            <div className="absolute inset-0 border-2 border-brand-500/20 rounded-full scale-110 animate-ping duration-[3s]" />
            
            <div className="relative w-32 h-32 rounded-full brand-gradient flex items-center justify-center text-white/50 shadow-2xl shadow-brand-500/20">
              <User size={56} strokeWidth={1} />
            </div>

            <div className="absolute -bottom-2 -right-2 w-10 h-10 rounded-2xl bg-navy-900 border border-white/10 flex items-center justify-center text-emerald-500 shadow-xl">
              <Shield size={18} />
            </div>
          </div>
          
          <div className="space-y-3">
            <h2 className="text-[10px] font-bold text-brand-400 uppercase tracking-[0.5em] leading-none mb-1">
              Incoming Connection
            </h2>
            <p className="text-4xl font-display font-bold tracking-tighter text-white capitalize truncate">
              {callerName}
            </p>
            <p className="text-[10px] font-bold text-navy-500 uppercase tracking-widest">
              Secured Peer Request
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-6 pt-4">
          <button
            onClick={onReject}
            className="group flex flex-col items-center gap-3"
          >
            <div className="w-full aspect-square rounded-3xl bg-red-500/10 border border-red-500/20 flex items-center justify-center text-red-500 group-hover:bg-red-500 group-hover:text-white transition-all duration-300">
              <PhoneOff size={24} strokeWidth={2} />
            </div>
            <span className="text-[9px] font-bold text-navy-500 uppercase tracking-widest group-hover:text-red-500">Decline</span>
          </button>
          
          <button
            onClick={onAccept}
            className="group flex flex-col items-center gap-3"
          >
            <div className="w-full aspect-square rounded-3xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-500 group-hover:bg-emerald-500 group-hover:text-white transition-all duration-300">
              <Phone size={24} strokeWidth={2} />
            </div>
            <span className="text-[9px] font-bold text-navy-500 uppercase tracking-widest group-hover:text-emerald-500">Accept</span>
          </button>
        </div>
      </motion.div>
    </div>
  );
};

export default IncomingCallModal;
