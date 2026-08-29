import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import axiosInstance from "../axiosinstance";
import { ENDPOINTS } from "../endpoints";
import type { ApiResponse } from "../auth/schema";
import type { Conversation, Message } from "@/store/chatStore";

// ─── 1. Fetch all conversations ───────────────────────────────────────────────
export const useGetConversations = () => {
  return useQuery<Conversation[]>({
    queryKey: ["conversations"],
    queryFn: async () => {
      const res = await axiosInstance.get<ApiResponse<Conversation[]>>(
        ENDPOINTS.CONVERSATIONS.LIST
      );
      return res.data.data;
    },
  });
};

// ─── 2. Get or create a direct conversation with a friend ────────────────────
export const useGetOrCreateConversation = () => {
  const queryClient = useQueryClient();
  return useMutation<Conversation, Error, string>({
    mutationFn: async (friendId: string) => {
      const res = await axiosInstance.post<ApiResponse<Conversation>>(
        ENDPOINTS.CONVERSATIONS.DIRECT(friendId)
      );
      return res.data.data;
    },
    onSuccess: () => {
      // Invalidate conversations list so sidebar refreshes automatically
      queryClient.invalidateQueries({ queryKey: ["conversations"] });
    },
  });
};

// ─── 3. Fetch message history for a specific conversation ─────────────────────
export const useGetMessages = (conversationId: string | null) => {
  return useQuery<Message[]>({
    queryKey: ["messages", conversationId],
    queryFn: async () => {
      const res = await axiosInstance.get<ApiResponse<Message[]>>(
        ENDPOINTS.CONVERSATIONS.MESSAGES(conversationId!)
      );
      return res.data.data;
    },
    // Only execute query if a conversation is selected (not null)
    enabled: !!conversationId,
    staleTime: 0, // Always get fresh messages when switching rooms
  });
};

// ─── 4. Mark all messages in a conversation as read ──────────────────────────
export const useMarkAsRead = () => {
  const queryClient = useQueryClient();
  return useMutation<void, Error, string>({
    mutationFn: async (conversationId: string) => {
      await axiosInstance.put(ENDPOINTS.CONVERSATIONS.READ(conversationId));
    },
    onSuccess: (_, conversationId) => {
      // Instantly clear the unreadCount in the local cache
      const updateUnread = (key: string[]) => {
        queryClient.setQueryData<Conversation[]>(key, (old) => {
          if (!old) return old;
          return old.map((conv) =>
            conv._id === conversationId ? { ...conv, unreadCount: 0 } : conv
          );
        });
      };
      updateUnread(["conversations"]);
      updateUnread(["groups"]);
    },
  });
};
