"use client";

import { RefObject } from "react";
import type { Message } from "@/store/chatStore";
import type { AuthUser } from "@/api/auth/schema";

interface Props {
  messages: Message[];
  currentUserId: string;
  otherParticipant: AuthUser;
  isTyping: boolean;
  messagesEndRef: RefObject<HTMLDivElement | null>;
}

function formatTime(dateStr: string) {
  return new Date(dateStr).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function getInitials(name: string) {
  return name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2);
}

export default function MessageThread({
  messages, currentUserId, otherParticipant, isTyping, messagesEndRef,
}: Props) {

  if (messages.length === 0 && !isTyping) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
        <p className="text-sm text-muted-foreground">
          No messages yet. Say hello to {otherParticipant.name}!
        </p>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto px-6 py-4 space-y-3">
      {messages.map((msg) => {
        const isOwn = msg.sender._id === currentUserId;
        const isRead = isOwn && msg.readBy.includes(otherParticipant._id);

        return (
          <div
            key={msg._id}
            className={`flex items-end gap-2 ${isOwn ? "flex-row-reverse" : "flex-row"}`}
          >
            {/* Other person's avatar — only shown on their messages */}
            {!isOwn && (
              <div className="w-7 h-7 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-[10px] font-bold flex-shrink-0">
                {otherParticipant.avatar
                  // eslint-disable-next-line @next/next/no-img-element
                  ? <img src={otherParticipant.avatar} alt={otherParticipant.name} className="w-full h-full rounded-full object-cover" />
                  : getInitials(otherParticipant.name)}
              </div>
            )}

            {/* Bubble + Timestamp */}
            <div className={`max-w-[70%] flex flex-col ${isOwn ? "items-end" : "items-start"}`}>
              <div className={`px-4 py-2.5 rounded-2xl text-sm leading-relaxed
                ${isOwn
                  ? "bg-blue-600 text-white rounded-br-sm"
                  : "bg-white/10 text-white/90 rounded-bl-sm"}`}>
                {msg.text}
              </div>
              <p className="text-[10px] text-muted-foreground mt-1 px-1 flex items-center gap-1">
                {formatTime(msg.createdAt)}
                {isRead && <span className="text-blue-400 font-medium">• Seen</span>}
              </p>
            </div>
          </div>
        );
      })}

      {/* Animated Typing Dots */}
      {isTyping && (
        <div className="flex items-end gap-2">
          <div className="w-7 h-7 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-[10px] font-bold">
            {getInitials(otherParticipant.name)}
          </div>
          <div className="bg-white/10 rounded-2xl rounded-bl-sm px-4 py-3 flex gap-1 items-center">
            <span className="w-1.5 h-1.5 bg-white/50 rounded-full animate-bounce [animation-delay:0ms]" />
            <span className="w-1.5 h-1.5 bg-white/50 rounded-full animate-bounce [animation-delay:150ms]" />
            <span className="w-1.5 h-1.5 bg-white/50 rounded-full animate-bounce [animation-delay:300ms]" />
          </div>
        </div>
      )}

      {/* Invisible div for auto-scroll anchor */}
      <div ref={messagesEndRef} />
    </div>
  );
}
