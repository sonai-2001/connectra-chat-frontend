"use client";

import { useGetFriends, useUnfriend } from "@/api/friend-requests/hooks";
import { Users, UserMinus, MessageSquare } from "lucide-react";
import Link from "next/link";

export default function FriendsPage() {
  const { data: friends, isLoading } = useGetFriends();
  const { mutate: unfriend, isPending } = useUnfriend();

  return (
    <div className="p-8 space-y-6 max-w-5xl">
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-400 flex items-center justify-center">
          <Users className="w-5 h-5" />
        </div>
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-white">Friends</h1>
          <p className="text-xs text-muted-foreground">
            {friends?.length ?? 0} connection{friends?.length !== 1 ? "s" : ""}
          </p>
        </div>
      </div>

      {isLoading ? (
        <div className="h-40 flex items-center justify-center">
          <div className="w-6 h-6 border-2 border-blue-500/30 border-t-blue-500 rounded-full animate-spin" />
        </div>
      ) : !friends?.length ? (
        <div className="glass border border-white/10 rounded-2xl p-12 text-center space-y-3">
          <Users className="w-10 h-10 text-muted-foreground mx-auto" />
          <p className="text-white font-semibold">No friends yet</p>
          <p className="text-sm text-muted-foreground">Start connecting with people on the suggestions page.</p>
          <Link
            href="/suggestions"
            className="inline-block mt-2 px-5 py-2 bg-blue-500/10 text-blue-400 border border-blue-500/20 rounded-xl text-sm font-medium hover:bg-blue-500/20 transition-all"
          >
            Find People
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {friends.map((friend) => {
            const initials = friend.name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2);
            return (
              <div
                key={friend._id}
                className="glass border border-white/10 rounded-2xl p-5 flex flex-col gap-4 hover:bg-white/5 transition-all"
              >
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                    {friend.avatar ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={friend.avatar} alt={friend.name} className="w-full h-full rounded-full object-cover" />
                    ) : initials}
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold text-white text-sm truncate">{friend.name}</p>
                    <p className="text-xs text-muted-foreground">@{friend.username}</p>
                  </div>
                </div>

                {friend.bio && (
                  <p className="text-xs text-white/60 italic leading-relaxed line-clamp-2">{friend.bio}</p>
                )}

                <div className="flex items-center gap-2 mt-auto">
                  <Link
                    href="/chat"
                    className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-semibold bg-blue-500/10 text-blue-400 border border-blue-500/20 hover:bg-blue-500/20 transition-all"
                  >
                    <MessageSquare className="w-3.5 h-3.5" /> Message
                  </Link>
                  <button
                    onClick={() => unfriend(friend._id)}
                    disabled={isPending}
                    className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-semibold bg-red-500/5 text-red-400 border border-red-500/15 hover:bg-red-500/10 transition-all disabled:opacity-50"
                  >
                    <UserMinus className="w-3.5 h-3.5" /> Unfriend
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
