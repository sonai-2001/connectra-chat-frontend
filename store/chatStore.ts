import { create } from "zustand";
import type { AuthUser } from "@/api/auth/schema";

export interface Message {
  _id: string;
  conversationId: string;
  sender: AuthUser;
  text: string;
  readBy: string[];
  readReceipts?: {
    user: AuthUser;
    readAt: string;
  }[];
  createdAt: string;
}

export interface Conversation {
  _id: string;
  participants: AuthUser[];
  lastMessage: Message | null;
  unreadCount?: number;
  updatedAt: string;
  // Group-specific fields
  isGroup?: boolean;
  name?: string;       // group display name
  avatar?: string;     // group avatar URL
  admin?: AuthUser;    // group creator / admin
}

type SidebarTab = "direct" | "groups";

interface ChatState {
  // Currently selected active conversation room (works for both direct + group)
  selectedConversation: Conversation | null;
  setSelectedConversation: (conv: Conversation | null) => void;

  // Messages inside the active conversation
  messages: Message[];
  setMessages: (msgs: Message[]) => void;
  appendMessage: (msg: Message) => void;

  // Array of user IDs currently online
  onlineUserIds: string[];
  setOnlineUsers: (ids: string[]) => void;

  // Map of conversationId -> array of user IDs typing
  typingUsers: Record<string, string[]>;
  addTypingUser: (conversationId: string, userId: string) => void;
  removeTypingUser: (conversationId: string, userId: string) => void;
  clearTypingUsers: (conversationId: string) => void;

  // Update readBy and readReceipts on all messages in a conversation locally (for Seen indicator and Message Info)
  markConversationAsReadLocally: (
    conversationId: string, 
    readerId: string, 
    readAt?: string,
    readerObj?: AuthUser
  ) => void;

  // Sidebar tab: "direct" chats or "groups"
  activeTab: SidebarTab;
  setActiveTab: (tab: SidebarTab) => void;
}

export const useChatStore = create<ChatState>((set) => ({
  selectedConversation: null,
  setSelectedConversation: (conv) =>
    set({ selectedConversation: conv, messages: [] }),

  messages: [],
  setMessages: (msgs) => set({ messages: msgs }),
  appendMessage: (msg) =>
    set((state) => {
      // ONLY append the message if it belongs to the currently open conversation
      if (state.selectedConversation?._id !== msg.conversationId) {
        return state;
      }
      const exists = state.messages.some((m) => m._id === msg._id);
      if (exists) return state;
      return { messages: [...state.messages, msg] };
    }),

  onlineUserIds: [],
  setOnlineUsers: (ids) => set({ onlineUserIds: ids }),

  typingUsers: {},
  addTypingUser: (conversationId, userId) =>
    set((state) => {
      const current = state.typingUsers[conversationId] || [];
      if (current.includes(userId)) return state;
      return {
        typingUsers: { ...state.typingUsers, [conversationId]: [...current, userId] },
      };
    }),
  removeTypingUser: (conversationId, userId) =>
    set((state) => {
      const current = state.typingUsers[conversationId] || [];
      if (!current.includes(userId)) return state;
      return {
        typingUsers: { ...state.typingUsers, [conversationId]: current.filter((id) => id !== userId) },
      };
    }),
  clearTypingUsers: (conversationId) =>
    set((state) => ({
      typingUsers: { ...state.typingUsers, [conversationId]: [] },
    })),

  markConversationAsReadLocally: (conversationId, readerId, readAt, readerObj) =>
    set((state) => ({
      messages: state.messages.map((msg) => {
        if (msg.conversationId === conversationId && !msg.readBy.includes(readerId)) {
          const newReceipts = msg.readReceipts ? [...msg.readReceipts] : [];
          if (readerObj && readAt) {
            newReceipts.push({ user: readerObj, readAt });
          }
          return { 
            ...msg, 
            readBy: [...msg.readBy, readerId],
            readReceipts: newReceipts
          };
        }
        return msg;
      }),
    })),

  activeTab: "direct",
  setActiveTab: (tab) => set({ activeTab: tab }),
}));
