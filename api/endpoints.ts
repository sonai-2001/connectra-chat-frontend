/**
 * Central API endpoint definitions.
 * All API paths are stored here — never hardcode a URL anywhere else.
 * Usage: ENDPOINTS.AUTH.LOGIN  →  "/auth/login"
 */
export const ENDPOINTS = {
  AUTH: {
    REGISTER: "/auth/register",
    LOGIN: "/auth/login",
    LOGOUT: "/auth/logout",
    ME: "/auth/me",
  },
  // Future modules — add here as you build them
  USERS: {
    SUGGESTIONS: "/users/suggestions",
    SEARCH: "/users/search",
    PROFILE: (id: string) => `/users/${id}`,
    UPDATE_PROFILE: "/users/profile",
  },
  FRIENDS: {
    LIST: "/friends",
    UNFRIEND: (friendId: string) => `/friends/${friendId}`,
  },
  FRIEND_REQUESTS: {
    SEND: (userId: string) => `/friend-requests/send/${userId}`,
    ACCEPT: (requestId: string) => `/friend-requests/accept/${requestId}`,
    REJECT: (requestId: string) => `/friend-requests/reject/${requestId}`,
    CANCEL: (requestId: string) => `/friend-requests/cancel/${requestId}`,
    RECEIVED: "/friend-requests/received",
    SENT: "/friend-requests/sent",
  },
  CONVERSATIONS: {
    LIST: "/conversations",
    DIRECT: (friendId: string) => `/conversations/direct/${friendId}`,
    MESSAGES: (conversationId: string) => `/conversations/${conversationId}/messages`,
    READ: (conversationId: string) => `/conversations/${conversationId}/read`,
  },
} as const;
