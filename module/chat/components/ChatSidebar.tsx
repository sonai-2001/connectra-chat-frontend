"use client";

import { Search, Users, Circle } from "lucide-react";
import type { Conversation } from "@/store/chatStore";
import type { AuthUser } from "@/api/auth/schema";

interface Props {
  conversations: Conversation[];
  friends: AuthUser[];
  selectedConversationId: string | null;
  currentUserId: string;
  onlineUserIds: string[];
  loadingConvs: boolean;
  search: string;
  onSearchChange: (value: string) => void;
  onSelectConversation: (conv: Conversation) => void;
  onOpenFriendChat: (friendId: string) => void;
}

function getInitials(name: string) {
  return name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2);
}

function Avatar({ user, size = "md" }: { user: AuthUser; size?: "sm" | "md" }) {
  const dim = size === "sm" ? "w-7 h-7 text-[10px]" : "w-10 h-10 text-xs";
  return (
    <div className={`${dim} rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold flex-shrink-0`}>
      {user.avatar
        // eslint-disable-next-line @next/next/no-img-element
        ? <img src={user.avatar} alt={user.name} className="w-full h-full rounded-full object-cover" />
        : getInitials(user.name)}
    </div>
  );
}

export default function ChatSidebar({
  conversations, friends, selectedConversationId, currentUserId,
  onlineUserIds, loadingConvs, search, onSearchChange,
  onSelectConversation, onOpenFriendChat,
}: Props) {

  const getOtherParticipant = (conv: Conversation) =>
    conv.participants.find((p) => p._id !== currentUserId);

  // Friends who don't have an existing conversation yet
  const friendsWithoutConv = friends.filter(
    (f) => !conversations.some((c) => c.participants.some((p) => p._id === f._id))
  );

  const filteredConvs = conversations.filter((conv) => {
    const other = getOtherParticipant(conv);
    return (
      other?.name.toLowerCase().includes(search.toLowerCase()) ||
      other?.username.toLowerCase().includes(search.toLowerCase())
    );
  });

  return (
    <aside className="w-72 flex-shrink-0 border-r border-white/5 flex flex-col bg-zinc-950/60">
      {/* Search Bar */}
      <div className="p-4 border-b border-white/5 flex-shrink-0">
        <h2 className="text-base font-bold text-white mb-3">Messages</h2>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground pointer-events-none" />
          <input
            type="text"
            placeholder="Search conversations..."
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full bg-white/5 border border-white/10 rounded-xl pl-8 pr-3 py-2 text-sm text-white placeholder:text-muted-foreground focus:outline-none focus:border-blue-500/40 transition-colors"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {/* Loading Spinner */}
        {loadingConvs ? (
          <div className="h-24 flex items-center justify-center">
            <div className="w-5 h-5 border-2 border-blue-500/30 border-t-blue-500 rounded-full animate-spin" />
          </div>
        ) : (
          <>
            {/* Active Conversations */}
            {filteredConvs.map((conv) => {
              const other = getOtherParticipant(conv);
              if (!other) return null;
              const isActive = selectedConversationId === conv._id;
              const online = onlineUserIds.includes(other._id);
              const unreadCount = conv.unreadCount ?? 0;

              return (
                <button
                  key={conv._id}
                  onClick={() => onSelectConversation(conv)}
                  className={`w-full flex items-center gap-3 px-4 py-3.5 text-left transition-all border-r-2
                    ${isActive ? "bg-blue-500/10 border-blue-500" : "hover:bg-white/5 border-transparent"}`}
                >
                  <div className="relative">
                    <Avatar user={other} />
                    {online && <Circle className="absolute -bottom-0.5 -right-0.5 w-3 h-3 fill-green-500 text-green-500 bg-zinc-950 rounded-full" />}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className={`text-sm font-medium truncate ${isActive ? "text-white" : "text-white/80"}`}>
                      {other.name}
                    </p>
                    <p className="text-xs text-muted-foreground truncate">
                      {typeof conv.lastMessage === "object" && conv.lastMessage?.text
                        ? conv.lastMessage.text
                        : "Start a conversation"}
                    </p>
                  </div>
                  {/* Unread badge */}
                  {unreadCount > 0 && (
                    <span className="ml-auto flex-shrink-0 w-5 h-5 rounded-full bg-blue-500 text-white text-[10px] font-bold flex items-center justify-center">
                      {unreadCount > 9 ? "9+" : unreadCount}
                    </span>
                  )}
                </button>
              );
            })}

            {/* Friends without a conversation yet */}
            {friendsWithoutConv.length > 0 && (
              <>
                <p className="px-4 py-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Friends
                </p>
                {friendsWithoutConv.map((friend) => {
                  const online = onlineUserIds.includes(friend._id);
                  return (
                    <button
                      key={friend._id}
                      onClick={() => onOpenFriendChat(friend._id)}
                      className="w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-white/5 border-r-2 border-transparent transition-all"
                    >
                      <div className="relative">
                        <Avatar user={friend} />
                        {online && <Circle className="absolute -bottom-0.5 -right-0.5 w-3 h-3 fill-green-500 text-green-500 bg-zinc-950 rounded-full" />}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-white/80 truncate">{friend.name}</p>
                        <p className="text-xs text-muted-foreground">Start chatting</p>
                      </div>
                    </button>
                  );
                })}
              </>
            )}

            {/* Empty State */}
            {filteredConvs.length === 0 && friendsWithoutConv.length === 0 && (
              <div className="p-6 text-center">
                <Users className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                <p className="text-xs text-muted-foreground">Add friends to start chatting!</p>
              </div>
            )}
          </>
        )}
      </div>
    </aside>
  );
}
