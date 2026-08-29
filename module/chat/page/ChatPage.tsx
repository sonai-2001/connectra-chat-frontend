"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { MessageSquare } from "lucide-react";
import { useGetMe } from "@/api/auth/hooks";
import { useGetFriends } from "@/api/friend-requests/hooks";
import {
  useGetConversations,
  useGetOrCreateConversation,
  useGetMessages,
  useMarkAsRead,
} from "@/api/conversations/hooks";
import { useGetGroups } from "@/api/groups/hooks";
import { useChatStore } from "@/store/chatStore";
import { getSocket } from "@/lib/socket";

import ChatSidebar from "../components/ChatSidebar";
import ChatHeader from "../components/ChatHeader";
import MessageThread from "../components/MessageThread";
import ChatInputBar from "../components/ChatInputBar";
import type { Conversation } from "@/store/chatStore";

export default function ChatPage() {
  const { data: user } = useGetMe();
  const { data: friends = [] } = useGetFriends();
  const { data: conversations = [], isLoading: loadingConvs } = useGetConversations();
  const { data: groups = [], isLoading: loadingGroups } = useGetGroups();
  const { mutate: openConversation } = useGetOrCreateConversation();
  const { mutate: markConversationAsRead } = useMarkAsRead();

  const {
    selectedConversation,
    setSelectedConversation,
    messages,
    setMessages,
    onlineUserIds,
    typingUsers,
    activeTab,
    setActiveTab,
  } = useChatStore();

  const { data: fetchedMessages } = useGetMessages(selectedConversation?._id ?? null);

  const [text, setText] = useState("");
  const [search, setSearch] = useState("");
  const [isSending, setIsSending] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const typingTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Is the current conversation a group?
  const isGroup = selectedConversation?.isGroup ?? false;

  // The other participant (only relevant for direct chats)
  const otherParticipant = !isGroup && selectedConversation
    ? selectedConversation.participants.find((p) => p._id !== user?._id) ?? null
    : null;

  // Load REST message history into Zustand when conversation is selected
  useEffect(() => {
    if (fetchedMessages) setMessages(fetchedMessages);
  }, [fetchedMessages, setMessages]);

  // Automatically mark incoming messages as read if the chat is currently open
  useEffect(() => {
    if (selectedConversation && messages.length > 0 && user?._id) {
      const lastMsg = messages[messages.length - 1];
      const isIncoming = lastMsg && lastMsg.sender._id !== user._id;
      const isUnread = lastMsg && !lastMsg.readBy.includes(user._id);

      if (isIncoming && isUnread) {
        markConversationAsRead(selectedConversation._id);
      }
    }
  }, [messages, selectedConversation, user?._id, markConversationAsRead]);

  // Notify server that we've read via socket (real-time Seen indicator for direct & groups)
  useEffect(() => {
    if (!selectedConversation || !user?._id) return;
    
    // For direct chats we need the other participant, for groups we just need isGroup
    if (!isGroup && !otherParticipant) return;

    const socket = getSocket();
    socket.emit("message:read", {
      conversationId: selectedConversation._id,
      senderId: isGroup ? undefined : otherParticipant?._id,
      isGroup: isGroup,
    });
  }, [selectedConversation?._id, isGroup, otherParticipant?._id, user?._id, otherParticipant, selectedConversation]);

  // Scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Typing & online status
  const activeTypingUsers = selectedConversation
    ? typingUsers[selectedConversation._id] || []
    : [];

  const isOnline = !isGroup && otherParticipant
    ? onlineUserIds.includes(otherParticipant._id)
    : false;

  // Clear typing timeout and emit stop when conversation changes or unmounts
  useEffect(() => {
    return () => {
      if (typingTimerRef.current) {
        clearTimeout(typingTimerRef.current);
        const socket = getSocket();
        if (selectedConversation?._id) {
          socket.emit("typing:stop", {
            conversationId: selectedConversation._id,
            isGroup: selectedConversation.isGroup,
            receiverId: !selectedConversation.isGroup && otherParticipant ? otherParticipant._id : undefined,
          });
        }
      }
    };
  }, [selectedConversation?._id, selectedConversation?.isGroup, otherParticipant, selectedConversation]);

  // Select conversation and mark as read
  const handleSelectConversation = (conv: Conversation) => {
    // Before switching, clear typing if active
    if (typingTimerRef.current && selectedConversation) {
      clearTimeout(typingTimerRef.current);
      getSocket().emit("typing:stop", {
        conversationId: selectedConversation._id,
        isGroup: selectedConversation.isGroup,
        receiverId: !selectedConversation.isGroup && otherParticipant ? otherParticipant._id : undefined,
      });
      typingTimerRef.current = null;
    }
    
    setSelectedConversation(conv);
    markConversationAsRead(conv._id);
    setText("");
  };

  // Open a new direct conversation with a friend
  const handleOpenFriendChat = (friendId: string) => {
    openConversation(friendId, {
      onSuccess: (conv) => {
        setSelectedConversation(conv);
        markConversationAsRead(conv._id);
      },
    });
  };

  // Send a message via the correct socket event
  const handleSend = useCallback(() => {
    if (!text.trim() || !selectedConversation) return;

    const socket = getSocket();

    if (isGroup) {
      // Group message: server broadcasts to all participants
      socket.emit("group:message:send", {
        conversationId: selectedConversation._id,
        text: text.trim(),
      });
    } else {
      // Direct message: send to one receiver
      if (!otherParticipant) return;
      socket.emit("message:send", {
        conversationId: selectedConversation._id,
        text: text.trim(),
        receiverId: otherParticipant._id,
      });

      // Clear typing indicator immediately
      if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
      socket.emit("typing:stop", {
        conversationId: selectedConversation._id,
        isGroup,
        receiverId: isGroup ? undefined : otherParticipant?._id,
      });
      typingTimerRef.current = null;
    }

    setText("");
    setIsSending(false);
  }, [text, selectedConversation, isGroup, otherParticipant]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // Typing events
  const handleTyping = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setText(val);
    if (!selectedConversation) return;
    
    const socket = getSocket();

    // If input is cleared, stop typing immediately
    if (!val.trim()) {
      if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
      socket.emit("typing:stop", {
        conversationId: selectedConversation._id,
        isGroup,
        receiverId: isGroup ? undefined : otherParticipant?._id,
      });
      typingTimerRef.current = null;
      return;
    }

    // Emit start if first keystroke
    if (!typingTimerRef.current) {
      socket.emit("typing:start", {
        conversationId: selectedConversation._id,
        isGroup,
        receiverId: isGroup ? undefined : otherParticipant?._id,
      });
    }

    // Reset debounce timeout
    if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
    typingTimerRef.current = setTimeout(() => {
      socket.emit("typing:stop", {
        conversationId: selectedConversation._id,
        isGroup,
        receiverId: isGroup ? undefined : otherParticipant?._id,
      });
      typingTimerRef.current = null;
    }, 1500);
  };

  // Show the chat area only when a conversation is selected and valid
  const showChat =
    selectedConversation &&
    (isGroup || otherParticipant);

  const chatPlaceholder = isGroup
    ? `Message ${selectedConversation?.name ?? "the group"}...`
    : `Message ${otherParticipant?.name ?? ""}...`;

  return (
    <div className="flex h-full overflow-hidden">
      {/* ── Left Panel ──────────────────────────────────────────────────────── */}
      <ChatSidebar
        conversations={conversations}
        groups={groups}
        friends={friends}
        selectedConversationId={selectedConversation?._id ?? null}
        currentUserId={user?._id ?? ""}
        onlineUserIds={onlineUserIds}
        loadingConvs={loadingConvs}
        loadingGroups={loadingGroups}
        search={search}
        activeTab={activeTab}
        onSearchChange={setSearch}
        onSelectConversation={handleSelectConversation}
        onOpenFriendChat={handleOpenFriendChat}
        onTabChange={setActiveTab}
      />

      {/* ── Right Panel ─────────────────────────────────────────────────────── */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {!showChat ? (
          <div className="flex-1 flex flex-col items-center justify-center gap-4 text-center p-8">
            <div className="w-16 h-16 rounded-2xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400">
              <MessageSquare className="w-7 h-7" />
            </div>
            <div>
              <p className="font-semibold text-white text-lg">Your messages</p>
              <p className="text-sm text-muted-foreground mt-1">
                Select a conversation or start a new one.
              </p>
            </div>
          </div>
        ) : (
          <>
            <ChatHeader
              conversation={selectedConversation}
              currentUserId={user?._id ?? ""}
              isOnline={isOnline}
              typingUsers={activeTypingUsers}
            />
            <MessageThread
              messages={messages}
              currentUserId={user?._id ?? ""}
              conversation={selectedConversation}
              typingUsers={activeTypingUsers}
              messagesEndRef={messagesEndRef}
            />
            <ChatInputBar
              text={text}
              isSending={isSending}
              placeholder={chatPlaceholder}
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
