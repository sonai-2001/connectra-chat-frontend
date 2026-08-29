"use client";

import { X, Users } from "lucide-react";
import type { Conversation } from "@/store/chatStore";

function getInitials(name: string) {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

interface Props {
  conversation: Conversation;
  currentUserId: string;
  onClose: () => void;
}

export default function GroupInfoModal({ conversation, currentUserId, onClose }: Props) {
  const memberCount = conversation.participants.length;
  const groupName = conversation.name ?? "Group";
  const adminId = conversation.admin?._id;

  // Sort participants so Admin is first, then You, then the rest
  const sortedParticipants = [...conversation.participants].sort((a, b) => {
    if (a._id === adminId) return -1;
    if (b._id === adminId) return 1;
    if (a._id === currentUserId) return -1;
    if (b._id === currentUserId) return 1;
    return a.name.localeCompare(b.name);
  });

  return (
    // Backdrop
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-md bg-zinc-900 border border-white/10 rounded-2xl shadow-2xl flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/10 flex-shrink-0">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-blue-400" />
            <h2 className="text-sm font-semibold text-white">Group Info</h2>
          </div>
          <button
            onClick={onClose}
            className="w-7 h-7 rounded-lg hover:bg-white/10 flex items-center justify-center text-muted-foreground hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-6">
          {/* Group Details */}
          <div className="flex flex-col items-center text-center space-y-3">
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center text-white flex-shrink-0 overflow-hidden shadow-lg">
              {conversation.avatar ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={conversation.avatar}
                  alt={groupName}
                  className="w-full h-full object-cover"
                />
              ) : (
                <Users className="w-8 h-8" />
              )}
            </div>
            <div>
              <h3 className="text-xl font-bold text-white">{groupName}</h3>
              <p className="text-sm text-muted-foreground mt-1">
                {memberCount} participant{memberCount !== 1 ? "s" : ""}
              </p>
            </div>
          </div>

          {/* Members List */}
          <div>
            <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3 px-1">
              Participants
            </h4>
            <div className="space-y-1">
              {sortedParticipants.map((member) => {
                const isYou = member._id === currentUserId;
                const isAdmin = member._id === adminId;

                return (
                  <div
                    key={member._id}
                    className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl bg-white/5 border border-transparent hover:bg-white/10 transition-all"
                  >
                    {/* Avatar */}
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                      {member.avatar ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={member.avatar}
                          alt={member.name}
                          className="w-full h-full rounded-full object-cover"
                        />
                      ) : (
                        getInitials(member.name)
                      )}
                    </div>

                    {/* Name */}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-white truncate">
                        {isYou ? "You" : member.name}
                      </p>
                      <p className="text-xs text-muted-foreground truncate">
                        @{member.username}
                      </p>
                    </div>

                    {/* Badges */}
                    <div className="flex flex-col items-end gap-1 flex-shrink-0">
                      {isAdmin && (
                        <span className="text-[10px] font-medium bg-blue-500/20 text-blue-400 px-2 py-0.5 rounded-full border border-blue-500/30">
                          Admin
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
