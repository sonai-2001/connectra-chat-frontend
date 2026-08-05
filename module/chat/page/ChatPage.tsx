"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { MessageSquare } from "lucide-react";
import { useGetMe } from "@/api/auth/hooks";
import { useGetFriends } from "@/api/friend-requests/hooks";
import { useGetConversations, useGetOrCreateConversation, useGetMessages } from "@/api/conversations/hooks";
import { useChatStore } from "@/store/chatStore";
import { getSocket } from "@/lib/socket";

import ChatSidebar from "../components/ChatSidebar";
import ChatHeader from "../components/ChatHeader";
import MessageThread from "../components/MessageThread";
import ChatInputBar from "../components/ChatInputBar";

export default function ChatPage() {
  const { data: user } = useGetMe();
  const { data: friends = [] } = useGetFriends();
  const { data: conversations = [], isLoading: loadingConvs } = useGetConversations();
  const { mutate: openConversation } = useGetOrCreateConversation();

  const {
    selectedConversation,
    setSelectedConversation,
    messages,
    setMessages,
    onlineUserIds,
    typingUsers,
  } = useChatStore();

  const { data: fetchedMessages } = useGetMessages(selectedConversation?._id ?? null);

  const [search, setSearch] = useState("");
  const [text, setText] = useState("");
  const [isSending, setIsSending] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const typingTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Load REST message history into Zustand when conversation is selected
  useEffect(() => {
    if (fetchedMessages) setMessages(fetchedMessages);
  }, [fetchedMessages, setMessages]);

  // Scroll to bottom whenever a new message arrives
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Get the other person in a 1-on-1 chat
  const otherParticipant = selectedConversation
    ? selectedConversation.participants.find((p) => p._id !== user?._id)
    : null;

  // Is the other person typing right now?
  const isTyping = selectedConversation
    ? !!typingUsers[selectedConversation._id]
    : false;

  // Is the other person currently online?
  const isOnline = otherParticipant
    ? onlineUserIds.includes(otherParticipant._id)
    : false;

  // Open a conversation when user clicks on a friend without existing chat
  const handleOpenFriendChat = (friendId: string) => {
    openConversation(friendId, {
      onSuccess: (conv) => setSelectedConversation(conv),
    });
  };

  // Send message over WebSocket
  const handleSend = useCallback(() => {
    if (!text.trim() || !selectedConversation || !otherParticipant) return;

    const socket = getSocket();
    socket.emit("message:send", {
      conversationId: selectedConversation._id,
      text: text.trim(),
      receiverId: otherParticipant._id,
    });

    setText("");
    setIsSending(false);

    // Clear typing indicator on send
    if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
    socket.emit("typing:stop", {
      conversationId: selectedConversation._id,
      receiverId: otherParticipant._id,
    });
  }, [text, selectedConversation, otherParticipant]);

  // Handle Enter key press to send
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // Emit typing events while user is typing
  const handleTyping = (e: React.ChangeEvent<HTMLInputElement>) => {
    setText(e.target.value);
    if (!selectedConversation || !otherParticipant) return;

    const socket = getSocket();
    socket.emit("typing:start", {
      conversationId: selectedConversation._id,
      receiverId: otherParticipant._id,
    });

    // Stop typing indicator after 1.5s of inactivity
    if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
    typingTimerRef.current = setTimeout(() => {
      socket.emit("typing:stop", {
        conversationId: selectedConversation._id,
        receiverId: otherParticipant?._id,
      });
    }, 1500);
  };

  return (
    <div className="flex h-full overflow-hidden">
      {/* ── Left Panel ─────────────────────────────────────────────────────── */}
      <ChatSidebar
        conversations={conversations}
        friends={friends}
        selectedConversationId={selectedConversation?._id ?? null}
        currentUserId={user?._id ?? ""}
        onlineUserIds={onlineUserIds}
        loadingConvs={loadingConvs}
        search={search}
        onSearchChange={setSearch}
        onSelectConversation={setSelectedConversation}
        onOpenFriendChat={handleOpenFriendChat}
      />

      {/* ── Right Panel ────────────────────────────────────────────────────── */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Empty State: No conversation selected */}
        {!selectedConversation || !otherParticipant ? (
          <div className="flex-1 flex flex-col items-center justify-center gap-4 text-center p-8">
            <div className="w-16 h-16 rounded-2xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400">
              <MessageSquare className="w-7 h-7" />
            </div>
            <div>
              <p className="font-semibold text-white text-lg">Your messages</p>
              <p className="text-sm text-muted-foreground mt-1">
                Select a conversation or start a new one with a friend.
              </p>
            </div>
          </div>
        ) : (
          <>
            <ChatHeader
              participant={otherParticipant}
              isOnline={isOnline}
              isTyping={isTyping}
            />
            <MessageThread
              messages={messages}
              currentUserId={user?._id ?? ""}
              otherParticipant={otherParticipant}
              isTyping={isTyping}
              messagesEndRef={messagesEndRef}
            />
            <ChatInputBar
              text={text}
              isSending={isSending}
              placeholder={`Message ${otherParticipant.name}...`}
              onChange={handleTyping}
              onSend={handleSend}
              onKeyDown={handleKeyDown}
            />
          </>
        )}
      </div>
    </div>
  );
}
