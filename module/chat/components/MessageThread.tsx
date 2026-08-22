"use client";

import { RefObject } from "react";
import { CheckCheck } from "lucide-react";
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
  return new Date(dateStr).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function getInitials(name: string) {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export default function MessageThread({
  messages,
  currentUserId,
  otherParticipant,
  isTyping,
  messagesEndRef,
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

  // Find the index of the LAST message sent by the current user.
  // We only show the "Seen" tick on that last message — just like WhatsApp.
  const lastOwnMessageIndex = messages.reduce(
    (lastIdx, msg, idx) =>
      msg.sender._id === currentUserId ? idx : lastIdx,
    -1
  );

  return (
    <div className="flex-1 overflow-y-auto px-6 py-4 space-y-3">
      {messages.map((msg, idx) => {
        const isOwn = msg.sender._id === currentUserId;
        const isLastOwn = isOwn && idx === lastOwnMessageIndex;
        const isSeen =
          isLastOwn && msg.readBy.includes(otherParticipant._id);

        return (
          <div
            key={msg._id}
            className={`flex items-end gap-2 ${
              isOwn ? "flex-row-reverse" : "flex-row"
            }`}
          >
            {/* Other person's avatar — only shown on their messages */}
            {!isOwn && (
              <div className="w-7 h-7 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-[10px] font-bold flex-shrink-0">
                {otherParticipant.avatar ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={otherParticipant.avatar}
                    alt={otherParticipant.name}
                    className="w-full h-full rounded-full object-cover"
                  />
                ) : (
                  getInitials(otherParticipant.name)
                )}
              </div>
            )}

            {/* Bubble + timestamp + read receipt */}
            <div
              className={`max-w-[70%] flex flex-col ${
                isOwn ? "items-end" : "items-start"
              }`}
            >
              <div
                className={`px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
                  isOwn
                    ? "bg-blue-600 text-white rounded-br-sm"
                    : "bg-white/10 text-white/90 rounded-bl-sm"
                }`}
              >
                {msg.text}
              </div>

              {/* Timestamp + read receipt row */}
              <div className="flex items-center gap-1 mt-1 px-1">
                <span className="text-[10px] text-muted-foreground">
                  {formatTime(msg.createdAt)}
                </span>

                {/* Double-tick icon — only on the last own message */}
                {isLastOwn && (
                  <CheckCheck
                    className={`w-3.5 h-3.5 transition-colors duration-300 ${
                      isSeen ? "text-blue-400" : "text-white/30"
                    }`}
                  />
                )}

                {/* "Seen" label on top of the tick when read */}
                {isSeen && (
                  <span className="text-[10px] text-blue-400 font-medium">
                    Seen
                  </span>
                )}
              </div>
            </div>
          </div>
        );
      })}

      {/* Animated typing dots */}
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

      {/* Auto-scroll anchor */}
      <div ref={messagesEndRef} />
    </div>
  );
}
