"use client";

import { useGetFriends } from "@/api/friend-requests/hooks";
import { MessageSquare, Search } from "lucide-react";
import { useState } from "react";

export default function ChatPage() {
  const { data: friends, isLoading } = useGetFriends();
  const [selected, setSelected] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  console.log('friends', friends);
  const filtered = friends?.filter((f) =>
    f.name.toLowerCase().includes(search.toLowerCase()) ||
    f.username.toLowerCase().includes(search.toLowerCase())
  );
  console.log('filtered', filtered);

  const selectedFriend = friends?.find((f) => f._id === selected);

  return (
    <div className="flex h-full">
      {/* ── Left: Friends List ─────────────────────── */}
      <aside className="w-72 flex-shrink-0 border-r border-white/5 flex flex-col bg-zinc-950/50">
        <div className="p-4 border-b border-white/5">
          <h2 className="text-base font-bold text-white mb-3">Messages</h2>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search friends..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-xl pl-8 pr-3 py-2 text-sm text-white placeholder:text-muted-foreground focus:outline-none focus:border-blue-500/40 transition-colors"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          {isLoading ? (
            <div className="h-32 flex items-center justify-center">
              <div className="w-5 h-5 border-2 border-blue-500/30 border-t-blue-500 rounded-full animate-spin" />
            </div>
          ) : !filtered?.length ? (
            <div className="p-6 text-center">
              <p className="text-xs text-muted-foreground">
                {search ? "No results found." : "Add friends to start chatting!"}
              </p>
            </div>
          ) : (
            filtered.map((friend) => {
              const initials = friend.name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2);
              const isActive = selected === friend._id;
              return (
                <button
                  key={friend._id}
                  onClick={() => setSelected(friend._id)}
                  className={`w-full flex items-center gap-3 px-4 py-3.5 text-left transition-all
                    ${isActive ? "bg-blue-500/10 border-r-2 border-blue-500" : "hover:bg-white/5 border-r-2 border-transparent"}`}
                >
                  <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                    {friend.avatar ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={friend.avatar} alt={friend.name} className="w-full h-full rounded-full object-cover" />
                    ) : initials}
                  </div>
                  <div className="min-w-0">
                    <p className={`text-sm font-medium truncate ${isActive ? "text-white" : "text-white/80"}`}>
                      {friend.name}
                    </p>
                    <p className="text-xs text-muted-foreground truncate">@{friend.username}</p>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </aside>

      {/* ── Right: Chat Window ──────────────────────── */}
      <div className="flex-1 flex flex-col">
        {!selectedFriend ? (
          <div className="flex-1 flex flex-col items-center justify-center gap-3 text-center p-8">
            <div className="w-16 h-16 rounded-2xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400">
              <MessageSquare className="w-7 h-7" />
            </div>
            <div>
              <p className="font-semibold text-white">Select a conversation</p>
              <p className="text-sm text-muted-foreground mt-1">
                Choose a friend from the list to start messaging.
              </p>
            </div>
          </div>
        ) : (
          <>
            {/* Chat Header */}
            <div className="h-16 flex items-center gap-3 px-6 border-b border-white/5 flex-shrink-0">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                {selectedFriend.avatar ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={selectedFriend.avatar} alt={selectedFriend.name} className="w-full h-full rounded-full object-cover" />
                ) : selectedFriend.name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2)}
              </div>
              <div>
                <p className="text-sm font-semibold text-white">{selectedFriend.name}</p>
                <p className="text-xs text-muted-foreground">@{selectedFriend.username}</p>
              </div>
            </div>

            {/* Message Area — placeholder */}
            <div className="flex-1 flex flex-col items-center justify-center gap-2 text-center p-8">
              <div className="w-12 h-12 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400 mb-2">
                <MessageSquare className="w-6 h-6" />
              </div>
              <p className="font-semibold text-white">Start a conversation</p>
              <p className="text-sm text-muted-foreground">
                Real-time messaging with {selectedFriend.name} is coming soon.
              </p>
            </div>

            {/* Input Bar — disabled placeholder */}
            <div className="h-20 px-6 flex items-center gap-3 border-t border-white/5 flex-shrink-0">
              <input
                type="text"
                placeholder={`Message ${selectedFriend.name}...`}
                disabled
                className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder:text-muted-foreground cursor-not-allowed opacity-50"
              />
              <button
                disabled
                className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-400 flex items-center justify-center opacity-50 cursor-not-allowed"
              >
                <SendIcon className="w-4 h-4" />
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function SendIcon({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="m22 2-7 20-4-9-9-4Z" /><path d="M22 2 11 13" />
    </svg>
  );
}
