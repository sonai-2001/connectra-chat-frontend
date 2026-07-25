"use client";

import { useGetMe } from "@/api/auth/hooks";
import { useGetSuggestions } from "@/api/users/hooks";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Users, MailOpen, Sparkles, ArrowRight, MessageSquare } from "lucide-react";

export default function HomePage() {
  const { data: user } = useGetMe();
  const { data: suggestions, isLoading: loadingSuggestions } = useGetSuggestions();
  const router = useRouter();

  // useEffect(() => {
  //   if (user && typeof user.friendsCount === "number" && user.friendsCount < 1) {
  //     router.push("/suggestions");
  //   }
  // }, [user, router]);

  const initials = user?.name
    ?.split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2) ?? "?";

  return (
    <div className="p-8 space-y-8 max-w-5xl">
      {/* ── Header ─────────────────────────────── */}
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-white">
          Welcome back, {user?.name?.split(" ")[0]} 👋
        </h1>
        <p className="text-muted-foreground mt-1 text-sm">
          Here's what's happening on Connectra today.
        </p>
      </div>

      {/* ── Stats Row ──────────────────────────── */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          {
            label: "Friends",
            value: user?.friendsCount ?? 0,
            icon: Users,
            href: "/friends",
            color: "blue",
          },
          {
            label: "Suggestions",
            value: suggestions?.length ?? 0,
            icon: Sparkles,
            href: "/suggestions",
            color: "purple",
          },
          {
            label: "Messages",
            value: "—",
            icon: MessageSquare,
            href: "/chat",
            color: "green",
          },
        ].map(({ label, value, icon: Icon, href, color }) => (
          <Link
            key={label}
            href={href}
            className="glass border border-white/10 rounded-2xl p-5 flex items-center gap-4 hover:bg-white/5 transition-all group"
          >
            <div
              className={`w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0
                ${color === "blue"   ? "bg-blue-500/10 text-blue-400 border border-blue-500/20"   : ""}
                ${color === "purple" ? "bg-purple-500/10 text-purple-400 border border-purple-500/20" : ""}
                ${color === "green"  ? "bg-green-500/10 text-green-400 border border-green-500/20"  : ""}
              `}
            >
              <Icon className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-2xl font-extrabold text-white leading-none">{value}</p>
              <p className="text-xs text-muted-foreground mt-1">{label}</p>
            </div>
            <ArrowRight className="w-4 h-4 text-muted-foreground ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
          </Link>
        ))}
      </div>

      {/* ── People You May Know ─────────────────── */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-semibold text-white">People You May Know</h2>
          <Link href="/suggestions" className="text-xs text-blue-400 hover:text-blue-300 flex items-center gap-1 transition-colors">
            See all <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {loadingSuggestions ? (
          <div className="h-40 flex items-center justify-center">
            <div className="w-6 h-6 border-2 border-blue-500/30 border-t-blue-500 rounded-full animate-spin" />
          </div>
        ) : !suggestions?.length ? (
          <div className="glass rounded-2xl border border-white/10 p-8 text-center">
            <p className="text-sm text-muted-foreground">No new suggestions right now.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {suggestions.slice(0, 3).map((person) => {
              const pi = person.name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2);
              return (
                <div
                  key={person._id}
                  className="glass border border-white/10 rounded-2xl p-5 flex flex-col items-center text-center space-y-3 hover:bg-white/5 transition-all"
                >
                  <div className="w-14 h-14 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold text-lg">
                    {person.avatar ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={person.avatar} alt={person.name} className="w-full h-full rounded-full object-cover" />
                    ) : pi}
                  </div>
                  <div>
                    <p className="font-semibold text-white text-sm">{person.name}</p>
                    <p className="text-xs text-muted-foreground">@{person.username}</p>
                  </div>
                  <Link
                    href="/suggestions"
                    className="w-full py-2 text-xs font-semibold rounded-xl bg-blue-500/10 text-blue-400 border border-blue-500/20 hover:bg-blue-500/20 transition-all"
                  >
                    Connect
                  </Link>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* ── Quick Profile Card ──────────────────── */}
      <section className="glass border border-white/10 rounded-2xl p-6 flex items-center gap-5">
        <div className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-xl font-extrabold flex-shrink-0">
          {user?.avatar ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={user.avatar} alt={user.name} className="w-full h-full rounded-full object-cover" />
          ) : initials}
        </div>
        <div className="min-w-0">
          <p className="font-bold text-white text-lg">{user?.name}</p>
          <p className="text-sm text-muted-foreground">@{user?.username}</p>
          <p className="text-xs text-muted-foreground mt-1 italic">
            {user?.bio || "Add a bio to let people know who you are."}
          </p>
        </div>
      </section>
    </div>
  );
}
