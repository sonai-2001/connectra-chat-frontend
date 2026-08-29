"use client";

import { RefObject, useState } from "react";
import { CheckCheck, Info } from "lucide-react";
import type { Message, Conversation } from "@/store/chatStore";
import type { AuthUser } from "@/api/auth/schema";
import MessageInfoModal from "./MessageInfoModal";

interface Props {
  messages: Message[];
  currentUserId: string;
  conversation: Conversation;
  typingUsers: string[];
  messagesEndRef: RefObject<HTMLDivElement | null>;
}

function formatTime(dateStr: string) {
  return new Date(dateStr).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function getInitials(name: string) {
  return name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2);
}

function SenderAvatar({ user }: { user: AuthUser }) {
  return (
    <div className="w-7 h-7 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-[10px] font-bold flex-shrink-0">
      {user.avatar ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={user.avatar} alt={user.name} className="w-full h-full rounded-full object-cover" />
      ) : (
        getInitials(user.name)
      )}
    </div>
  );
}

export default function MessageThread({
  messages,
  currentUserId,
  conversation,
  typingUsers,
  messagesEndRef,
}: Props) {
  const [infoMessage, setInfoMessage] = useState<Message | null>(null);
  
  const isGroup = conversation.isGroup ?? false;

  // For direct chats, the other participant for the typing bubble
  const otherParticipant = !isGroup
    ? conversation.participants.find((p) => p._id !== currentUserId)
    : null;

  // Display name used in the empty state
  const chatName = isGroup
    ? (conversation.name ?? "the group")
    : (otherParticipant?.name ?? "them");

  if (messages.length === 0 && typingUsers.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
        <p className="text-sm text-muted-foreground">
          No messages yet. Say hello to {chatName}!
        </p>
      </div>
    );
  }

  // For direct chats: find the last own message index to place the Seen tick
  const lastOwnMessageIndex = !isGroup
    ? messages.reduce(
        (lastIdx, msg, idx) =>
          msg.sender._id === currentUserId ? idx : lastIdx,
        -1
      )
    : -1;

  return (
    <div className="flex-1 overflow-y-auto px-6 py-4 space-y-3">
      {messages.map((msg, idx) => {
        const isOwn = msg.sender._id === currentUserId;
        const isLastOwn = isOwn && idx === lastOwnMessageIndex;

        // Seen: only on last own message in a direct chat when the other person has read it
        const isSeen =
          !isGroup &&
          isLastOwn &&
          !!otherParticipant &&
          msg.readBy.includes(otherParticipant._id);

        return (
          <div
            key={msg._id}
            className={`flex items-end gap-2 ${isOwn ? "flex-row-reverse" : "flex-row"}`}
          >
            {/* Avatar for other people's messages */}
            {!isOwn && <SenderAvatar user={msg.sender} />}

            {/* Bubble + metadata */}
            <div className={`max-w-[70%] flex flex-col ${isOwn ? "items-end" : "items-start"}`}>
              {/* Sender name — only shown in group chats on other people's messages */}
              {isGroup && !isOwn && (
                <p className="text-[10px] font-medium text-blue-400 mb-0.5 px-1">
                  {msg.sender.name}
                </p>
              )}

              <div
                onContextMenu={(e) => {
                  if (isGroup && isOwn) {
                    e.preventDefault();
                    setInfoMessage(msg);
                  }
                }}
                className={`px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
                  isOwn
                    ? "bg-blue-600 text-white rounded-br-sm cursor-context-menu"
                    : "bg-white/10 text-white/90 rounded-bl-sm"
                }`}
              >
                {msg.text}
              </div>

              {/* Timestamp + read receipt */}
              <div className="flex items-center gap-1 mt-1 px-1">
                <span className="text-[10px] text-muted-foreground">
                  {formatTime(msg.createdAt)}
                </span>

                {/* Double-tick: direct chats only, last own message only */}
                {isLastOwn && !isGroup && (
                  <CheckCheck
                    className={`w-3.5 h-3.5 transition-colors duration-300 ${
                      isSeen ? "text-blue-400" : "text-white/30"
                    }`}
                  />
                )}
                {isSeen && (
                  <span className="text-[10px] text-blue-400 font-medium">Seen</span>
                )}
                
                {/* Info indicator for group messages */}
                {isGroup && isOwn && (
                  <button 
                    onClick={() => setInfoMessage(msg)}
                    className="ml-1 opacity-0 group-hover:opacity-100 transition-opacity p-0.5 hover:bg-white/10 rounded-md"
                    title="Message Info"
                  >
                    <Info className="w-3 h-3 text-muted-foreground" />
                  </button>
                )}
              </div>
            </div>
          </div>
        );
      })}

      {/* Typing indicators */}
      {typingUsers.map((typingUserId) => {
        const typingUser = conversation.participants.find(p => p._id === typingUserId);
        if (!typingUser || typingUserId === currentUserId) return null;
        
        return (
          <div key={`typing-${typingUserId}`} className="flex items-end gap-2">
            <SenderAvatar user={typingUser} />
            <div className="bg-white/10 rounded-2xl rounded-bl-sm px-4 py-3 flex flex-col items-start min-w-[60px]">
              {isGroup && (
                <p className="text-[10px] font-medium text-blue-400 mb-1 px-0.5">
                  {typingUser.name.split(' ')[0]}
                </p>
              )}
              <div className="flex gap-1 items-center h-2">
                <span className="w-1.5 h-1.5 bg-white/50 rounded-full animate-bounce [animation-delay:0ms]" />
                <span className="w-1.5 h-1.5 bg-white/50 rounded-full animate-bounce [animation-delay:150ms]" />
                <span className="w-1.5 h-1.5 bg-white/50 rounded-full animate-bounce [animation-delay:300ms]" />
              </div>
            </div>
          </div>
        );
      })}

      <div ref={messagesEndRef} />

      {infoMessage && (
        <MessageInfoModal 
          message={infoMessage}
          conversation={conversation}
          onClose={() => setInfoMessage(null)}
        />
      )}
    </div>
  );
}
