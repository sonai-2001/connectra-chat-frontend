"use client";

import { useGetSentRequests, useCancelRequest } from "@/api/friend-requests/hooks";
import { Send, X, Clock } from "lucide-react";

export default function SentRequestsPage() {
  const { data: requests, isLoading } = useGetSentRequests();
  const { mutate: cancel, isPending: cancelling } = useCancelRequest();

  return (
    <div className="p-8 space-y-6 max-w-3xl">
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-400 flex items-center justify-center">
          <Send className="w-5 h-5" />
        </div>
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-white">Sent Requests</h1>
          <p className="text-xs text-muted-foreground">
            {requests?.length ?? 0} awaiting response{requests?.length !== 1 ? "s" : ""}
          </p>
        </div>
      </div>

      {isLoading ? (
        <div className="h-40 flex items-center justify-center">
          <div className="w-6 h-6 border-2 border-blue-500/30 border-t-blue-500 rounded-full animate-spin" />
        </div>
      ) : !requests?.length ? (
        <div className="glass border border-white/10 rounded-2xl p-12 text-center space-y-2">
          <Clock className="w-10 h-10 text-muted-foreground mx-auto" />
          <p className="text-white font-semibold">No pending sent requests</p>
          <p className="text-sm text-muted-foreground">Requests you've sent will appear here until they are accepted or rejected.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {requests.map((req) => {
            const initials = req.receiver.name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2);
            return (
              <div
                key={req._id}
                className="glass border border-white/10 rounded-2xl p-5 flex items-center gap-4 hover:bg-white/5 transition-all"
              >
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                  {req.receiver.avatar ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={req.receiver.avatar} alt={req.receiver.name} className="w-full h-full rounded-full object-cover" />
                  ) : initials}
                </div>

                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-white text-sm">{req.receiver.name}</p>
                  <p className="text-xs text-muted-foreground">@{req.receiver.username}</p>
                  {req.receiver.bio && (
                    <p className="text-xs text-white/50 mt-1 italic line-clamp-1">{req.receiver.bio}</p>
                  )}
                </div>

                <div className="flex items-center gap-3 flex-shrink-0">
                  <span className="text-xs text-yellow-500/70 bg-yellow-500/5 border border-yellow-500/10 px-3 py-1 rounded-full">
                    Pending
                  </span>
                  <button
                    onClick={() => cancel(req._id)}
                    disabled={cancelling}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-red-500/5 text-red-400 border border-red-500/15 hover:bg-red-500/10 transition-all disabled:opacity-50"
                  >
                    <X className="w-3.5 h-3.5" /> Cancel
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
