"use client";

import { X, CheckCheck } from "lucide-react";
import type { Message, Conversation } from "@/store/chatStore";

function getInitials(name?: string) {
  if (!name) return "";
  return name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2);
}

function formatReadTime(dateStr: string) {
  const date = new Date(dateStr);
  const now = new Date();
  const isToday =
    date.getDate() === now.getDate() &&
    date.getMonth() === now.getMonth() &&
    date.getFullYear() === now.getFullYear();

  const isYesterday =
    date.getDate() === now.getDate() - 1 &&
    date.getMonth() === now.getMonth() &&
    date.getFullYear() === now.getFullYear();

  const time = date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

  if (isToday) return `Today, ${time}`;
  if (isYesterday) return `Yesterday, ${time}`;
  
  return `${date.toLocaleDateString([], { day: "numeric", month: "short" })}, ${time}`;
}

interface Props {
  message: Message;
  conversation: Conversation;
  onClose: () => void;
}

export default function MessageInfoModal({ message, conversation, onClose }: Props) {
  // Safe default for readReceipts if not yet populated
  const readReceipts = message.readReceipts ?? [];
  const readUserIds = new Set(readReceipts.map((r) => r.user._id));

  // Determine who has read and who hasn't
  const readBy = readReceipts.filter((r) => r.user._id !== message.sender._id);
  const notReadBy = conversation.participants.filter(
    (p) => !readUserIds.has(p._id) && p._id !== message.sender._id
  );

  return (
    // Backdrop
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-sm bg-zinc-900 border border-white/10 rounded-2xl shadow-2xl flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/10 flex-shrink-0">
          <div className="flex items-center gap-2">
            <CheckCheck className="w-4 h-4 text-blue-400" />
            <h2 className="text-sm font-semibold text-white">Message Info</h2>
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
          
          {/* Read By Section */}
          <div>
            <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3 px-1">
              Read by
            </h4>
            
            {readBy.length === 0 ? (
              <p className="text-sm text-muted-foreground px-1 italic">
                No one has read this message yet.
              </p>
            ) : (
              <div className="space-y-1">
                {readBy.map((receipt) => (
                  <div
                    key={receipt.user._id}
                    className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl bg-white/5 border border-transparent hover:bg-white/10 transition-all"
                  >
                    {/* Avatar */}
                    <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                      {receipt.user.avatar ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={receipt.user.avatar}
                          alt={receipt.user.name}
                          className="w-full h-full rounded-full object-cover"
                        />
                      ) : (
                        getInitials(receipt.user.name)
                      )}
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-white truncate">
                        {receipt.user.name}
                      </p>
                      <p className="text-xs text-blue-400/80 truncate font-medium">
                        {formatReadTime(receipt.readAt)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Not Read By Section */}
          <div>
            <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3 px-1">
              Not read by
            </h4>
            
            {notReadBy.length === 0 ? (
              <p className="text-sm text-muted-foreground px-1 italic">
                Everyone has read this message.
              </p>
            ) : (
              <div className="space-y-1">
                {notReadBy.map((user) => (
                  <div
                    key={user._id}
                    className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl opacity-60"
                  >
                    {/* Avatar */}
                    <div className="w-9 h-9 rounded-full bg-zinc-800 flex items-center justify-center text-white/50 text-xs font-bold flex-shrink-0">
                      {user.avatar ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={user.avatar}
                          alt={user.name}
                          className="w-full h-full rounded-full object-cover grayscale"
                        />
                      ) : (
                        getInitials(user.name)
                      )}
                    </div>

                    {/* Name */}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-white truncate">
                        {user.name}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}
