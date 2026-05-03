import React, { useState } from "react";
import { Video, ArrowRight, Shield, Globe, Zap, Users, Lock, MessageSquare } from "lucide-react";
import { motion } from "motion/react";

interface LoginProps {
  onLogin: (username: string) => void;
}

const LandingPage: React.FC<LoginProps> = ({ onLogin }) => {
  const [username, setUsername] = useState("");
  const [showInput, setShowInput] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (username.trim()) {
      onLogin(username.trim());
    }
  };

  return (
    <div className="min-h-screen bg-navy-950 text-navy-100 flex flex-col font-sans selection:bg-brand-500/30">
      {/* Background Ornamentation - Fixed and subtle */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-brand-500/5 rounded-full blur-[120px]" />
        <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-indigo-500/5 rounded-full blur-[120px]" />
      </div>

      {/* Navbar */}
      <nav className="relative z-10 w-full border-b border-white/5 bg-navy-950/50 backdrop-blur-xl transition-all">
        <div className="max-w-6xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 brand-gradient rounded-xl flex items-center justify-center shadow-lg shadow-brand-500/20">
              <Video className="text-white" size={18} />
            </div>
            <span className="font-display font-bold text-xl tracking-tight text-white">
              Kotha Shunbo
            </span>
          </div>
          
          <div className="hidden md:flex items-center gap-8">
            <a href="#features" className="text-sm font-medium text-navy-400 hover:text-white transition-colors">Features</a>
            <a href="#security" className="text-sm font-medium text-navy-400 hover:text-white transition-colors">Security</a>
            <button 
              onClick={() => setShowInput(true)}
              className="px-5 py-2.5 brand-gradient rounded-full text-sm font-semibold text-white shadow-lg shadow-brand-500/20 hover:scale-105 active:scale-95 transition-all"
            >
              Start Calling
            </button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <main className="flex-1 relative z-10 w-full overflow-y-auto custom-scrollbar">
        <div className="max-w-6xl mx-auto px-6 pt-16 pb-24 md:pt-24 md:pb-32 flex flex-col items-center text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="space-y-8 max-w-4xl"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-500/10 border border-brand-500/20">
              <span className="w-1.5 h-1.5 rounded-full bg-brand-500 animate-pulse" />
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-brand-400">
                Peer-to-Peer Encryption
              </span>
            </div>

            <div className="space-y-6">
              <h1 className="font-display font-bold text-4xl md:text-7xl lg:text-8xl tracking-tight text-gradient leading-[1.1]">
                Talk Freely. <br /> Be Heard.
              </h1>
              <p className="text-base md:text-xl text-navy-400 max-w-2xl mx-auto leading-relaxed">
                Connect instantly with crystal clear video and voice. Kotha Shunbo is built 
                for meaningful conversations with zero tracking and absolute privacy.
              </p>
            </div>

            <div className="pt-4 flex flex-col items-center gap-6">
              {!showInput ? (
                <button
                  onClick={() => setShowInput(true)}
                  className="group px-8 py-4 brand-gradient rounded-2xl text-white font-bold tracking-tight shadow-xl shadow-brand-500/20 hover:px-10 transition-all flex items-center gap-3"
                >
                  Start Instant Call
                  <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
                </button>
              ) : (
                <motion.form 
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  onSubmit={handleSubmit}
                  className="w-full max-w-md bg-navy-900 border border-white/5 p-8 rounded-[2.5rem] shadow-2xl space-y-4"
                >
                  <div className="space-y-1 text-left mb-6">
                    <label className="text-[10px] font-bold text-navy-500 uppercase tracking-widest pl-2">Set your username</label>
                    <input
                      type="text"
                      placeholder="e.g. SKYWALKER"
                      value={username}
                      onChange={(e) => setUsername(e.target.value.toUpperCase())}
                      className="w-full bg-navy-950 border border-navy-800 rounded-2xl px-5 py-4 focus:outline-none focus:border-brand-500/50 transition-all font-display font-medium tracking-wide text-white uppercase placeholder:text-navy-700"
                      autoFocus
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={!username.trim()}
                    className="w-full py-4 brand-gradient rounded-2xl text-white font-bold uppercase tracking-[0.2em] text-xs transition-all active:scale-[0.98] disabled:opacity-30 shadow-lg shadow-brand-500/10"
                  >
                    Enter Dashboard
                  </button>
                  <button 
                    type="button"
                    onClick={() => setShowInput(false)}
                    className="text-xs font-bold text-navy-600 uppercase tracking-widest hover:text-navy-400 transition-colors pt-2"
                  >
                    Cancel
                  </button>
                </motion.form>
              )}
              
              <div className="flex items-center gap-6 text-[10px] font-bold text-navy-600 uppercase tracking-[0.3em]">
                <div className="flex items-center gap-2">
                  <Shield size={12} className="text-emerald-500" /> Secure
                </div>
                <div className="flex items-center gap-2">
                  <Globe size={12} className="text-blue-500" /> Global
                </div>
                <div className="flex items-center gap-2">
                  <Zap size={12} className="text-amber-500" /> Instant
                </div>
              </div>
            </div>
          </motion.div>

          {/* Features Grid */}
          <section id="features" className="w-full pt-16 md:pt-32 grid md:grid-cols-3 gap-8 text-left">
            <div className="p-8 rounded-[2rem] bg-navy-900/40 border border-white/5 space-y-6 hover:bg-navy-900/60 transition-all group">
              <div className="w-12 h-12 rounded-2xl bg-brand-500/10 flex items-center justify-center text-brand-500 group-hover:brand-gradient group-hover:text-white transition-all">
                <Users size={24} />
              </div>
              <div className="space-y-3">
                <h3 className="font-display font-bold text-xl text-white">Community Driven</h3>
                <p className="text-sm text-navy-400 leading-relaxed">
                  Connect with people around the world instantly. No accounts required to start talking.
                </p>
              </div>
            </div>

            <div className="p-8 rounded-[2rem] bg-navy-900/40 border border-white/5 space-y-6 hover:bg-navy-900/60 transition-all group">
              <div className="w-12 h-12 rounded-2xl bg-brand-500/10 flex items-center justify-center text-brand-500 group-hover:brand-gradient group-hover:text-white transition-all">
                <Lock size={24} />
              </div>
              <div className="space-y-3">
                <h3 className="font-display font-bold text-xl text-white">Private by Design</h3>
                <p className="text-sm text-navy-400 leading-relaxed">
                  Your data never touches our servers. True peer-to-peer connection for total privacy.
                </p>
              </div>
            </div>

            <div className="p-8 rounded-[2rem] bg-navy-900/40 border border-white/5 space-y-6 hover:bg-navy-900/60 transition-all group">
              <div className="w-12 h-12 rounded-2xl bg-brand-500/10 flex items-center justify-center text-brand-500 group-hover:brand-gradient group-hover:text-white transition-all">
                <MessageSquare size={24} />
              </div>
              <div className="space-y-3">
                <h3 className="font-display font-bold text-xl text-white">Real-time Chat</h3>
                <p className="text-sm text-navy-400 leading-relaxed">
                  Integrated messaging system to share links and notes while you converse.
                </p>
              </div>
            </div>
          </section>
        </div>

        {/* Footer */}
        <footer className="w-full py-12 border-t border-white/5">
          <div className="max-w-6xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 brand-gradient rounded-md flex items-center justify-center">
                <Video className="text-white" size={12} />
              </div>
              <span className="text-xs font-bold text-white uppercase tracking-tighter">Kotha Shunbo</span>
            </div>
            <p className="text-[10px] font-bold text-navy-700 uppercase tracking-[0.5em]">
              © 2026 Premium Voice Experience
            </p>
            <div className="flex gap-6 text-[10px] font-bold text-navy-500 uppercase tracking-widest">
              <a href="#" className="hover:text-white transition-colors">Privacy</a>
              <a href="#" className="hover:text-white transition-colors">Terms</a>
              <a href="#" className="hover:text-white transition-colors">GitHub</a>
            </div>
          </div>
        </footer>
      </main>
    </div>
  );
};

export default LandingPage;
