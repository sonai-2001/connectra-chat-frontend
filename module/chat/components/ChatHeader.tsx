"use client";

import { useState } from "react";
import { Circle, Users } from "lucide-react";
import type { Conversation } from "@/store/chatStore";
import GroupInfoModal from "./GroupInfoModal";

interface Props {
  conversation: Conversation;
  currentUserId: string;
  isOnline: boolean;
  typingUsers: string[];
}

function getInitials(name: string) {
  return name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2);
}

export default function ChatHeader({
  conversation,
  currentUserId,
  isOnline,
  typingUsers,
}: Props) {
  const [showGroupInfo, setShowGroupInfo] = useState(false);

  // ── Group Mode ──────────────────────────────────────────────────────────────
  if (conversation.isGroup) {
    const memberCount = conversation.participants.length;
    const groupName = conversation.name ?? "Group";

    return (
      <>
        <div 
          onClick={() => setShowGroupInfo(true)}
          className="h-16 flex items-center gap-3 px-6 border-b border-white/5 flex-shrink-0 bg-zinc-950/40 cursor-pointer hover:bg-white/5 transition-colors"
        >
          {/* Group Avatar */}
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center text-white flex-shrink-0 overflow-hidden">
            {conversation.avatar ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={conversation.avatar}
                alt={groupName}
                className="w-full h-full object-cover"
              />
            ) : (
              <Users className="w-4 h-4" />
            )}
          </div>

          {/* Group Name + Member Count / Typing Status */}
          <div>
            <p className="text-sm font-semibold text-white">{groupName}</p>
            <p className="text-xs text-muted-foreground">
              {typingUsers.length > 0 ? (
                <span className="text-blue-400 font-medium">
                  {(() => {
                    const typists = typingUsers
                      .map((id) => conversation.participants.find((p) => p._id === id)?.name)
                      .filter(Boolean) as string[];
                      
                    if (typists.length === 1) return `${typists[0].split(' ')[0]} is typing...`;
                    if (typists.length === 2) return `${typists[0].split(' ')[0]} and ${typists[1].split(' ')[0]} are typing...`;
                    if (typists.length === 3) return `${typists[0].split(' ')[0]}, ${typists[1].split(' ')[0]} and ${typists[2].split(' ')[0]} are typing...`;
                    return "Several people are typing...";
                  })()}
                </span>
              ) : (
                `${memberCount} member${memberCount !== 1 ? "s" : ""}`
              )}
            </p>
          </div>
        </div>

        {showGroupInfo && (
          <GroupInfoModal 
            conversation={conversation} 
            currentUserId={currentUserId} 
            onClose={() => setShowGroupInfo(false)} 
          />
        )}
      </>
    );
  }

  // ── Direct Mode ─────────────────────────────────────────────────────────────
  const participant = conversation.participants.find(
    (p) => p._id !== currentUserId
  );

  if (!participant) return null;

  const initials = getInitials(participant.name);

  return (
    <div className="h-16 flex items-center gap-3 px-6 border-b border-white/5 flex-shrink-0 bg-zinc-950/40">
      {/* Avatar with Online Dot */}
      <div className="relative">
        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-xs font-bold">
          {participant.avatar ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={participant.avatar}
              alt={participant.name}
              className="w-full h-full rounded-full object-cover"
            />
          ) : (
            initials
          )}
        </div>
        {isOnline && (
          <Circle className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 fill-green-500 text-green-500 bg-zinc-950 rounded-full" />
        )}
      </div>

      {/* Name + Status */}
      <div>
        <p className="text-sm font-semibold text-white">{participant.name}</p>
        <p className="text-xs text-muted-foreground">
          {typingUsers.length > 0 ? (
            <span className="text-blue-400 font-medium">typing...</span>
          ) : isOnline ? (
            "Online"
          ) : (
            "Offline"
          )}
        </p>
      </div>
    </div>
  );
}
