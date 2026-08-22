import { create } from "zustand";
import type { AuthUser } from "@/api/auth/schema";

export interface Message {
  _id: string;
  conversationId: string;
  sender: AuthUser;
  text: string;
  readBy: string[];
  createdAt: string;
}

export interface Conversation {
  _id: string;
  participants: AuthUser[];
  lastMessage: Message | null;
  unreadCount?: number;
  updatedAt: string;
}

interface ChatState {
  // Currently selected active conversation room
  selectedConversation: Conversation | null;
  setSelectedConversation: (conv: Conversation | null) => void;

  // Messages inside the active conversation
  messages: Message[];
  setMessages: (msgs: Message[]) => void;
  appendMessage: (msg: Message) => void;

  // Array of user IDs currently online
  onlineUserIds: string[];
  setOnlineUsers: (ids: string[]) => void;

  // Map of conversationId -> isTyping boolean
  typingUsers: Record<string, boolean>;
  setTyping: (conversationId: string, isTyping: boolean) => void;

  // Update readBy on all messages in a conversation locally (for Seen indicator)
  markConversationAsReadLocally: (conversationId: string, readerId: string) => void;
}

export const useChatStore = create<ChatState>((set) => ({
  selectedConversation: null,
  setSelectedConversation: (conv) =>
    set({ selectedConversation: conv, messages: [] }),

  messages: [],
  setMessages: (msgs) => set({ messages: msgs }),
  appendMessage: (msg) =>
    set((state) => {
      // Avoid duplicate messages if received via multiple events
      const exists = state.messages.some((m) => m._id === msg._id);
      if (exists) return state;
      return { messages: [...state.messages, msg] };
    }),

  onlineUserIds: [],
  setOnlineUsers: (ids) => set({ onlineUserIds: ids }),

  typingUsers: {},
  setTyping: (conversationId, isTyping) =>
    set((state) => ({
      typingUsers: { ...state.typingUsers, [conversationId]: isTyping },
    })),

  // When we receive a read_ack socket event, patch all messages in that
  // conversation so the "Seen" label appears instantly for the sender
  markConversationAsReadLocally: (conversationId, readerId) =>
    set((state) => ({
      messages: state.messages.map((msg) =>
        msg.conversationId === conversationId && !msg.readBy.includes(readerId)
          ? { ...msg, readBy: [...msg.readBy, readerId] }
          : msg
      ),
    })),
}));

