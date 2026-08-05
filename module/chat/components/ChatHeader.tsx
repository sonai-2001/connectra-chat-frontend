"use client";

import { Circle } from "lucide-react";
import type { AuthUser } from "@/api/auth/schema";

interface Props {
  participant: AuthUser;
  isOnline: boolean;
  isTyping: boolean;
}

export default function ChatHeader({ participant, isOnline, isTyping }: Props) {
  const initials = participant.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <div className="h-16 flex items-center gap-3 px-6 border-b border-white/5 flex-shrink-0 bg-zinc-950/40">
      {/* Avatar with Online Dot */}
      <div className="relative">
        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-xs font-bold">
          {participant.avatar
            // eslint-disable-next-line @next/next/no-img-element
            ? <img src={participant.avatar} alt={participant.name} className="w-full h-full rounded-full object-cover" />
            : initials}
        </div>
        {isOnline && (
          <Circle className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 fill-green-500 text-green-500 bg-zinc-950 rounded-full" />
        )}
      </div>

      {/* Name + Status */}
      <div>
        <p className="text-sm font-semibold text-white">{participant.name}</p>
        <p className="text-xs text-muted-foreground">
          {isTyping
            ? <span className="text-blue-400 font-medium">typing...</span>
            : isOnline ? "Online" : "Offline"}
        </p>
      </div>
    </div>
  );
}
