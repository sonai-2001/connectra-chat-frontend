"use client";

import { useState } from "react";
import { Search, Users, Circle, Plus, MessageSquare } from "lucide-react";
import type { Conversation } from "@/store/chatStore";
import type { AuthUser } from "@/api/auth/schema";
import CreateGroupModal from "./CreateGroupModal";

interface Props {
  conversations: Conversation[];
  groups: Conversation[];
  friends: AuthUser[];
  selectedConversationId: string | null;
  currentUserId: string;
  onlineUserIds: string[];
  loadingConvs: boolean;
  loadingGroups: boolean;
  search: string;
  activeTab: "direct" | "groups";
  onSearchChange: (value: string) => void;
  onSelectConversation: (conv: Conversation) => void;
  onOpenFriendChat: (friendId: string) => void;
  onTabChange: (tab: "direct" | "groups") => void;
}

function getInitials(name: string) {
  return name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2);
}

function Avatar({
  src,
  name,
  size = "md",
}: {
  src?: string | null;
  name: string;
  size?: "sm" | "md";
}) {
  const dim = size === "sm" ? "w-7 h-7 text-[10px]" : "w-10 h-10 text-xs";
  return (
    <div
      className={`${dim} rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold flex-shrink-0`}
    >
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt={name} className="w-full h-full rounded-full object-cover" />
      ) : (
        getInitials(name)
      )}
    </div>
  );
}

// Group avatar: shows first 2 member avatars stacked
function GroupAvatar({
  participants,
  currentUserId,
  groupAvatar,
}: {
  participants: AuthUser[];
  currentUserId: string;
  groupAvatar?: string | null;
}) {
  if (groupAvatar) {
    return (
      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center flex-shrink-0 overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={groupAvatar} alt="group" className="w-full h-full object-cover" />
      </div>
    );
  }
  // Show the group icon if no custom avatar
  return (
    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center flex-shrink-0 text-white">
      <Users className="w-4 h-4" />
    </div>
  );
}

export default function ChatSidebar({
  conversations,
  groups,
  friends,
  selectedConversationId,
  currentUserId,
  onlineUserIds,
  loadingConvs,
  loadingGroups,
  search,
  activeTab,
  onSearchChange,
  onSelectConversation,
  onOpenFriendChat,
  onTabChange,
}: Props) {
  const [showCreateGroup, setShowCreateGroup] = useState(false);

  const getOtherParticipant = (conv: Conversation) =>
    conv.participants.find((p) => p._id !== currentUserId);

  // For direct tab: filter by other person's name
  const filteredConvs = conversations.filter((conv) => {
    const other = getOtherParticipant(conv);
    return (
      other?.name.toLowerCase().includes(search.toLowerCase()) ||
      other?.username.toLowerCase().includes(search.toLowerCase())
    );
  });

  // For groups tab: filter by group name
  const filteredGroups = groups.filter((g) =>
    g.name?.toLowerCase().includes(search.toLowerCase())
  );

  // Friends who don't have an existing direct conversation yet
  const friendsWithoutConv = friends.filter(
    (f) => !conversations.some((c) => c.participants.some((p) => p._id === f._id))
  );

  return (
    <>
      <aside className="w-72 flex-shrink-0 border-r border-white/5 flex flex-col bg-zinc-950/60">
        {/* Header + Search */}
        <div className="p-4 border-b border-white/5 flex-shrink-0 space-y-3">
          <h2 className="text-base font-bold text-white">Messages</h2>

          {/* Tab Switcher */}
          <div className="flex gap-1 bg-white/5 rounded-xl p-1">
            <button
              onClick={() => onTabChange("direct")}
              className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
                activeTab === "direct"
                  ? "bg-blue-600 text-white"
                  : "text-muted-foreground hover:text-white"
              }`}
            >
              <MessageSquare className="w-3 h-3" />
              Direct
            </button>
            <button
              onClick={() => onTabChange("groups")}
              className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
                activeTab === "groups"
                  ? "bg-blue-600 text-white"
                  : "text-muted-foreground hover:text-white"
              }`}
            >
              <Users className="w-3 h-3" />
              Groups
            </button>
          </div>

          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground pointer-events-none" />
            <input
              type="text"
              placeholder={activeTab === "direct" ? "Search conversations..." : "Search groups..."}
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-xl pl-8 pr-3 py-2 text-sm text-white placeholder:text-muted-foreground focus:outline-none focus:border-blue-500/40 transition-colors"
            />
          </div>
        </div>

        {/* List Area */}
        <div className="flex-1 overflow-y-auto">
          {/* ── DIRECT CONVERSATIONS TAB ──────────────────────────────────── */}
          {activeTab === "direct" && (
            <>
              {loadingConvs ? (
                <div className="h-24 flex items-center justify-center">
                  <div className="w-5 h-5 border-2 border-blue-500/30 border-t-blue-500 rounded-full animate-spin" />
                </div>
              ) : (
                <>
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
                        className={`w-full flex items-center gap-3 px-4 py-3.5 text-left transition-all border-r-2 ${
                          isActive
                            ? "bg-blue-500/10 border-blue-500"
                            : "hover:bg-white/5 border-transparent"
                        }`}
                      >
                        <div className="relative">
                          <Avatar src={other.avatar} name={other.name} />
                          {online && (
                            <Circle className="absolute -bottom-0.5 -right-0.5 w-3 h-3 fill-green-500 text-green-500 bg-zinc-950 rounded-full" />
                          )}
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
                        {unreadCount > 0 && (
                          <span className="ml-auto flex-shrink-0 w-5 h-5 rounded-full bg-blue-500 text-white text-[10px] font-bold flex items-center justify-center">
                            {unreadCount > 9 ? "9+" : unreadCount}
                          </span>
                        )}
                      </button>
                    );
                  })}

                  {/* Friends without a conversation */}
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
                              <Avatar src={friend.avatar} name={friend.name} />
                              {online && (
                                <Circle className="absolute -bottom-0.5 -right-0.5 w-3 h-3 fill-green-500 text-green-500 bg-zinc-950 rounded-full" />
                              )}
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

                  {filteredConvs.length === 0 && friendsWithoutConv.length === 0 && (
                    <div className="p-6 text-center">
                      <Users className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                      <p className="text-xs text-muted-foreground">Add friends to start chatting!</p>
                    </div>
                  )}
                </>
              )}
            </>
          )}

          {/* ── GROUPS TAB ───────────────────────────────────────────────── */}
          {activeTab === "groups" && (
            <>
              {loadingGroups ? (
                <div className="h-24 flex items-center justify-center">
                  <div className="w-5 h-5 border-2 border-blue-500/30 border-t-blue-500 rounded-full animate-spin" />
                </div>
              ) : (
                <>
                  {filteredGroups.map((group) => {
                    const isActive = selectedConversationId === group._id;
                    const unreadCount = group.unreadCount ?? 0;
                    const lastText =
                      typeof group.lastMessage === "object" && group.lastMessage?.text
                        ? group.lastMessage.text
                        : "No messages yet";

                    return (
                      <button
                        key={group._id}
                        onClick={() => onSelectConversation(group)}
                        className={`w-full flex items-center gap-3 px-4 py-3.5 text-left transition-all border-r-2 ${
                          isActive
                            ? "bg-blue-500/10 border-blue-500"
                            : "hover:bg-white/5 border-transparent"
                        }`}
                      >
                        <GroupAvatar
                          participants={group.participants}
                          currentUserId={currentUserId}
                          groupAvatar={group.avatar}
                        />
                        <div className="min-w-0 flex-1">
                          <p className={`text-sm font-medium truncate ${isActive ? "text-white" : "text-white/80"}`}>
                            {group.name}
                          </p>
                          <p className="text-xs text-muted-foreground truncate">{lastText}</p>
                        </div>
                        {unreadCount > 0 && (
                          <span className="ml-auto flex-shrink-0 w-5 h-5 rounded-full bg-blue-500 text-white text-[10px] font-bold flex items-center justify-center">
                            {unreadCount > 9 ? "9+" : unreadCount}
                          </span>
                        )}
                      </button>
                    );
                  })}

                  {filteredGroups.length === 0 && (
                    <div className="p-6 text-center">
                      <Users className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                      <p className="text-xs text-muted-foreground">No groups yet.</p>
                      <p className="text-xs text-muted-foreground">Create one below!</p>
                    </div>
                  )}

                  {/* New Group Button */}
                  <div className="px-4 py-3 border-t border-white/5 mt-auto">
                    <button
                      onClick={() => setShowCreateGroup(true)}
                      className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl border border-dashed border-blue-500/40 text-blue-400 hover:bg-blue-500/10 text-sm font-medium transition-all"
                    >
                      <Plus className="w-4 h-4" />
                      New Group
                    </button>
                  </div>
                </>
              )}
            </>
          )}
        </div>
      </aside>

      {/* Create Group Modal */}
      {showCreateGroup && (
        <CreateGroupModal
          friends={friends}
          onClose={() => setShowCreateGroup(false)}
          onCreated={(group) => {
            onSelectConversation(group);
          }}
        />
      )}
    </>
  );
}
