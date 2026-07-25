"use client";

import { useEffect } from "react";
import { getSocket } from "@/lib/socket";
import { useChatStore } from "@/store/chatStore";
import { useGetMe } from "@/api/auth/hooks";
import type { Message } from "@/store/chatStore";

/**
 * Manages the Socket.io connection lifecycle for the authenticated user.
 * - Connects socket on login, disconnects on logout.
 * - Listens for incoming real-time messages and updates Zustand.
 * - Broadcasts online user lists.
 * - Handles typing indicators.
 */
export const useSocket = () => {
  const { data: user } = useGetMe();
  const { appendMessage, setOnlineUsers, setTyping } = useChatStore();

  useEffect(() => {
    // Only connect if user is authenticated
    if (!user?._id) return;

    const socket = getSocket();

    if (!socket.connected) {
      socket.connect();
    }

    // 1. New incoming message
    const handleMessage = (message: Message) => {
      appendMessage(message);
    };

    // 2. Online users list updated
    const handleOnlineUsers = (ids: string[]) => {
      setOnlineUsers(ids);
    };

    // 3. Typing indicator start
    const handleTypingStart = ({ conversationId }: { conversationId: string }) => {
      setTyping(conversationId, true);
    };

    // 4. Typing indicator stop
    const handleTypingStop = ({ conversationId }: { conversationId: string }) => {
      setTyping(conversationId, false);
    };

    // Attach listeners
    socket.on("message:receive", handleMessage);
    socket.on("users:online", handleOnlineUsers);
    socket.on("typing:start", handleTypingStart);
    socket.on("typing:stop", handleTypingStop);

    // Clean up listeners on unmount to prevent duplicate handlers
    return () => {
      socket.off("message:receive", handleMessage);
      socket.off("users:online", handleOnlineUsers);
      socket.off("typing:start", handleTypingStart);
      socket.off("typing:stop", handleTypingStop);
    };
  }, [user?._id, appendMessage, setOnlineUsers, setTyping]);
};
