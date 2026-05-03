import React from "react";
import { Phone, Circle, User as UserIcon, Waves, Search, MoreHorizontal } from "lucide-react";
import { User } from "../types";
import { motion, AnimatePresence } from "motion/react";

interface UserListProps {
  users: User[];
  onCallUser: (user: User) => void;
  currentUserSocketId: string | null;
}

const UserList: React.FC<UserListProps> = ({ users, onCallUser, currentUserSocketId }) => {
  const [search, setSearch] = React.useState("");
  const otherUsers = users
    .filter((u) => u.socketId !== currentUserSocketId)
    .filter((u) => u.username.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="w-full max-w-5xl mx-auto space-y-12 pb-20">
      {/* Search & Header Section */}
      <div className="flex flex-col md:flex-row items-end md:items-center justify-between gap-6">
        <div className="w-full max-w-md space-y-4 text-left">
          <h2 className="text-2xl font-display font-bold text-white tracking-tight">Active Peers</h2>
          <div className="relative w-full">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-navy-600" size={16} />
            <input 
              type="text" 
              placeholder="Filter by name..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-navy-900 border border-white/5 rounded-2xl pl-12 pr-6 py-4 text-sm focus:outline-none focus:border-brand-500/50 transition-all placeholder:text-navy-700 text-white"
            />
          </div>
        </div>
        
        <div className="flex items-center gap-6">
          <div className="px-4 py-2 rounded-full border border-white/5 bg-navy-900 flex items-center gap-2 text-[10px] font-bold text-navy-400 uppercase tracking-widest">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            {otherUsers.length} Online
          </div>
          <button className="w-10 h-10 rounded-xl bg-navy-900 border border-white/5 flex items-center justify-center text-navy-500 hover:text-white transition-all">
            <MoreHorizontal size={18} />
          </button>
        </div>
      </div>

      {/* Peer Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <AnimatePresence mode="popLayout">
          {otherUsers.length > 0 ? (
            otherUsers.map((user, idx) => (
              <motion.div
                key={user.socketId}
                layout
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.3, delay: idx * 0.05 }}
                className="group relative bg-navy-900 border border-white/5 rounded-[2rem] p-8 flex flex-col gap-8 hover:bg-slate-800/40 hover:border-brand-500/20 transition-all"
              >
                <div className="flex items-start justify-between">
                  <div className="w-16 h-16 rounded-2xl brand-gradient flex items-center justify-center text-white shadow-xl shadow-brand-500/10 group-hover:scale-110 transition-transform">
                    <UserIcon size={28} strokeWidth={1.5} />
                  </div>
                  <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20">
                    <span className="text-[9px] font-bold text-emerald-500 uppercase tracking-widest">Ready</span>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="space-y-1">
                    <h3 className="text-2xl font-display font-bold text-white tracking-tight capitalize truncate">
                      {user.username}
                    </h3>
                    <p className="font-mono text-[10px] text-navy-600 uppercase tracking-[0.2em] font-black">
                      NODE_{user.socketId.slice(0, 8)}
                    </p>
                  </div>

                  <button
                    onClick={() => onCallUser(user)}
                    className="w-full py-4 rounded-2xl brand-gradient text-white flex items-center justify-center gap-3 font-bold uppercase tracking-widest text-[10px] shadow-lg shadow-brand-500/20 hover:scale-[1.02] active:scale-[0.98] transition-all"
                  >
                    <Phone size={16} strokeWidth={2.5} />
                    Initiate Connection
                  </button>
                </div>
              </motion.div>
            ))
          ) : (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="col-span-full py-40 text-center flex flex-col items-center gap-6"
            >
              <div className="w-20 h-20 rounded-full bg-navy-900 border border-white/5 flex items-center justify-center text-navy-800">
                <Waves size={32} strokeWidth={1} className="animate-pulse" />
              </div>
              <div className="space-y-2">
                <h3 className="text-xl font-display font-semibold text-white tracking-tight">Watching for Peers</h3>
                <p className="text-sm text-navy-500 max-w-xs mx-auto leading-relaxed">
                  The dashboard is active and listening for incoming connections on the mesh network.
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default UserList;
