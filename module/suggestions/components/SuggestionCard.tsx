"use client";

import { motion, useMotionValue, useTransform } from "framer-motion";
import { User, MessageSquare, Check, X } from "lucide-react";
import type { AuthUser } from "@/api/auth/schema";

interface SuggestionCardProps {
  user: AuthUser;
  active: boolean;
  onSwipeLeft: () => void;  // Skip
  onSwipeRight: () => void; // Connect
}

export default function SuggestionCard({
  user,
  active,
  onSwipeLeft,
  onSwipeRight,
}: SuggestionCardProps) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  // Rotate card as it is dragged left/right
  const rotate = useTransform(x, [-150, 150], [-15, 15]);
  
  // Fade card out as it is dragged far left/right
  const opacity = useTransform(x, [-200, -150, 0, 150, 200], [0.5, 0.8, 1, 0.8, 0.5]);

  // Color indicators for overlays
  const likeOpacity = useTransform(x, [0, 100], [0, 1]);
  const nopeOpacity = useTransform(x, [-100, 0], [1, 0]);

  const handleDragEnd = (event: any, info: any) => {
    const swipeThreshold = 120;
    if (info.offset.x > swipeThreshold) {
      onSwipeRight();
    } else if (info.offset.x < -swipeThreshold) {
      onSwipeLeft();
    }
  };

  if (!active) {
    return null; // Only render the active top card for gesture tracking
  }

  // Get initials for profile placeholder
  const initials = user.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <motion.div
      style={{ x, y, rotate, opacity, zIndex: 10 }}
      drag={active}
      dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }}
      dragElastic={0.7}
      onDragEnd={handleDragEnd}
      className="absolute w-full max-w-sm aspect-[3/4] cursor-grab active:cursor-grabbing select-none"
      whileTap={{ scale: 1.02 }}
      transition={{ type: "spring", stiffness: 300, damping: 20 }}
    >
      <div className="relative h-full w-full rounded-2xl overflow-hidden glass border border-white/10 shadow-2xl flex flex-col bg-black/40 backdrop-blur-xl">
        {/* Profile Avatar / Cover Photo Area */}
        <div className="relative flex-1 bg-gradient-to-br from-blue-600/20 to-purple-600/20 flex items-center justify-center p-6 border-b border-white/5">
          {user.avatar ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={user.avatar}
              alt={user.name}
              className="w-32 h-32 rounded-full object-cover border-2 border-white/20 shadow-xl pointer-events-none"
            />
          ) : (
            <div className="w-32 h-32 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-4xl font-extrabold shadow-xl border-2 border-white/10">
              {initials}
            </div>
          )}

          {/* Swipe Badge Overlays */}
          <motion.div
            style={{ opacity: likeOpacity }}
            className="absolute top-6 right-6 px-4 py-2 border-2 border-green-500 text-green-500 font-extrabold text-sm uppercase rounded-lg rotate-12 bg-green-500/10 pointer-events-none"
          >
            Connect
          </motion.div>
          <motion.div
            style={{ opacity: nopeOpacity }}
            className="absolute top-6 left-6 px-4 py-2 border-2 border-red-500 text-red-500 font-extrabold text-sm uppercase rounded-lg -rotate-12 bg-red-500/10 pointer-events-none"
          >
            Skip
          </motion.div>
        </div>

        {/* User Info Details */}
        <div className="p-6 space-y-4">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-xl font-bold text-white tracking-tight">{user.name}</h3>
              <span className="text-xs text-blue-400 bg-blue-500/10 px-2 py-0.5 rounded-full border border-blue-500/20">
                @{user.username}
              </span>
            </div>
            <p className="text-xs text-muted-foreground mt-1">Joined Connectra</p>
          </div>

          <div className="flex items-start gap-2.5 bg-white/5 p-3 rounded-xl border border-white/5">
            <MessageSquare className="w-4 h-4 text-purple-400 mt-0.5 flex-shrink-0" />
            <p className="text-sm text-white/80 leading-relaxed italic">
              {user.bio || "Hey there! I am using Connectra to meet cool people."}
            </p>
          </div>
        </div>

        {/* Quick action buttons on card footer */}
        <div className="h-20 border-t border-white/5 flex items-center justify-around px-8 bg-zinc-950/20">
          <button
            onClick={onSwipeLeft}
            className="w-12 h-12 rounded-full border border-red-500/20 bg-red-500/5 hover:bg-red-500/10 text-red-400 flex items-center justify-center transition-all hover:scale-110 active:scale-95 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
          <button
            onClick={onSwipeRight}
            className="w-12 h-12 rounded-full border border-green-500/20 bg-green-500/5 hover:bg-green-500/10 text-green-400 flex items-center justify-center transition-all hover:scale-110 active:scale-95 cursor-pointer"
          >
            <Check className="w-5 h-5" />
          </button>
        </div>
      </div>
    </motion.div>
  );
}
