"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useGetMe } from "@/api/auth/hooks";
import { useLogout } from "@/api/auth/hooks";
import { useRouter } from "next/navigation";
import {
  LayoutDashboard,
  MessageSquare,
  Users,
  MailOpen,
  Send,
  Sparkles,
  LogOut,
} from "lucide-react";

const NAV_ITEMS = [
  { label: "Home",               href: "/dashboard",          icon: LayoutDashboard },
  { label: "Messages",           href: "/chat",               icon: MessageSquare   },
  { label: "Friends",            href: "/friends",            icon: Users           },
  { label: "Received Requests",  href: "/requests/received",  icon: MailOpen        },
  { label: "Sent Requests",      href: "/requests/sent",      icon: Send            },
  { label: "Suggestions",        href: "/suggestions",        icon: Sparkles        },
];

export default function Sidebar() {
  const pathname = usePathname();
  const { data: user } = useGetMe();
  const { mutate: logout, isPending: isLoggingOut } = useLogout();
  const router = useRouter();

  const handleLogout = () => {
    logout(undefined, {
      onSuccess: () => router.push("/login"),
    });
  };

  const initials = user?.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2) ?? "?";

  return (
    <aside className="fixed top-0 left-0 h-screen w-64 flex flex-col z-40 bg-zinc-950 border-r border-white/5">
      {/* ── Logo ─────────────────────────────────── */}
      <div className="h-16 flex items-center gap-2.5 px-5 border-b border-white/5 flex-shrink-0">
        <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
          <span className="text-white font-bold text-base">C</span>
        </div>
        <span className="text-lg font-bold tracking-tight text-white">Connectra</span>
      </div>

      {/* ── User Profile ─────────────────────────── */}
      <div className="px-4 py-4 border-b border-white/5 flex-shrink-0">
        <div className="flex items-center gap-3 p-3 rounded-xl bg-white/5">
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
            {user?.avatar ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={user.avatar} alt={user.name} className="w-full h-full rounded-full object-cover" />
            ) : (
              initials
            )}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-white truncate">{user?.name ?? "Loading..."}</p>
            <p className="text-xs text-muted-foreground truncate">@{user?.username}</p>
          </div>
        </div>
      </div>

      {/* ── Navigation ───────────────────────────── */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {NAV_ITEMS.map(({ label, href, icon: Icon }) => {
          const active = pathname === href || (href !== "/dashboard" && pathname.startsWith(href));
          return (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all group
                ${active
                  ? "bg-blue-500/15 text-blue-400 border border-blue-500/20"
                  : "text-muted-foreground hover:text-white hover:bg-white/5 border border-transparent"
                }`}
            >
              <Icon
                className={`w-4 h-4 flex-shrink-0 transition-colors ${
                  active ? "text-blue-400" : "text-muted-foreground group-hover:text-white"
                }`}
              />
              {label}
            </Link>
          );
        })}
      </nav>

      {/* ── Logout ───────────────────────────────── */}
      <div className="px-3 pb-4 flex-shrink-0 border-t border-white/5 pt-3">
        <button
          onClick={handleLogout}
          disabled={isLoggingOut}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-muted-foreground hover:text-red-400 hover:bg-red-500/5 border border-transparent hover:border-red-500/10 transition-all disabled:opacity-50"
        >
          <LogOut className="w-4 h-4 flex-shrink-0" />
          {isLoggingOut ? "Logging out..." : "Logout"}
        </button>
      </div>
    </aside>
  );
}
