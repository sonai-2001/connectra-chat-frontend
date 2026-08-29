"use client";

import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { getSocket } from "@/lib/socket";
import { useChatStore } from "@/store/chatStore";
import { useGetMe } from "@/api/auth/hooks";
import type { Message, Conversation } from "@/store/chatStore";

/**
 * Manages the Socket.io connection lifecycle for the authenticated user.
 * - Connects socket on login, disconnects on logout.
 * - Listens for incoming real-time messages.
 * - Listens for read receipts (message:read_ack) to update "Seen" status.
 * - Syncs online user list and typing indicators.
 */
export const useSocket = () => {
  const { data: user } = useGetMe();
  const queryClient = useQueryClient();
  const {
    appendMessage,
    markConversationAsReadLocally,
    setOnlineUsers,
    addTypingUser,
    removeTypingUser,
    selectedConversation,
  } = useChatStore();

  useEffect(() => {
    if (!user?._id) return;

    const socket = getSocket();
    if (!socket.connected) {
      socket.connect();
    }

    // ── 1. Incoming message ───────────────────────────────────────────────────
    const handleMessage = (message: Message) => {
      appendMessage(message);

      const isActiveConversation =
        selectedConversation?._id === message.conversationId;

      const updateCacheKey = (key: string[]) => {
        let found = false;
        queryClient.setQueryData<Conversation[]>(key, (old) => {
          if (!old) return old;
          const exists = old.some((c) => c._id === message.conversationId);
          if (exists) {
            found = true;
            const updated = old.map((conv) => {
              if (conv._id === message.conversationId) {
                const newUnreadCount = isActiveConversation
                  ? 0
                  : (conv.unreadCount ?? 0) + 1;
                return {
                  ...conv,
                  lastMessage: message,
                  unreadCount: newUnreadCount,
                  updatedAt: message.createdAt,
                };
              }
              return conv;
            });
            return updated.sort(
              (a, b) =>
                new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
            );
          }
          return old;
        });
        return found;
      };

      const foundInConversations = updateCacheKey(["conversations"]);
      const foundInGroups = updateCacheKey(["groups"]);

      if (!foundInConversations && !foundInGroups) {
        queryClient.invalidateQueries({ queryKey: ["conversations"] });
        queryClient.invalidateQueries({ queryKey: ["groups"] });
      }
    };

    // ── 2. Read receipt — other person opened and read the conversation ────────
    // When the receiver reads our messages, the server fires this event back to
    // us (the sender) so we can update the "Seen" indicator without refreshing.
    const handleReadAck = ({
      conversationId,
      readerId,
      readAt,
    }: {
      conversationId: string;
      readerId: string;
      readAt?: string;
    }) => {
      // Find the reader object from participants if available
      const readerObj = selectedConversation?.participants.find((p) => p._id === readerId);
      
      // Update every message in this conversation in Zustand:
      // add the readerId to each message's readBy array so "Seen" appears
      markConversationAsReadLocally(conversationId, readerId, readAt, readerObj);
    };

    // ── 3. Online users list ──────────────────────────────────────────────────
    const handleOnlineUsers = (ids: string[]) => setOnlineUsers(ids);

    // ── 4. Typing indicators ──────────────────────────────────────────────────
    const handleTypingStart = ({ conversationId, senderId }: { conversationId: string; senderId: string }) => {
      if (senderId) addTypingUser(conversationId, senderId);
    };

    const handleTypingStop = ({ conversationId, senderId }: { conversationId: string; senderId: string }) => {
      if (senderId) removeTypingUser(conversationId, senderId);
    };

    socket.on("message:receive", handleMessage);
    socket.on("message:read_ack", handleReadAck);
    socket.on("users:online", handleOnlineUsers);
    socket.on("typing:start", handleTypingStart);
    socket.on("typing:stop", handleTypingStop);

    return () => {
      socket.off("message:receive", handleMessage);
      socket.off("message:read_ack", handleReadAck);
      socket.off("users:online", handleOnlineUsers);
      socket.off("typing:start", handleTypingStart);
      socket.off("typing:stop", handleTypingStop);
    };
  }, [
    user?._id,
    appendMessage,
    markConversationAsReadLocally,
    setOnlineUsers,
    addTypingUser,
    removeTypingUser,
    selectedConversation?._id,
    selectedConversation?.participants,
    queryClient,
  ]);
};
