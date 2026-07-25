"use client";

import { useGetReceivedRequests, useAcceptRequest, useRejectRequest } from "@/api/friend-requests/hooks";
import { MailOpen, Check, X, Clock } from "lucide-react";

export default function ReceivedRequestsPage() {
  const { data: requests, isLoading } = useGetReceivedRequests();
  const { mutate: accept, isPending: accepting } = useAcceptRequest();
  const { mutate: reject, isPending: rejecting } = useRejectRequest();

  return (
    <div className="p-8 space-y-6 max-w-3xl">
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl bg-green-500/10 border border-green-500/20 text-green-400 flex items-center justify-center">
          <MailOpen className="w-5 h-5" />
        </div>
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-white">Received Requests</h1>
          <p className="text-xs text-muted-foreground">
            {requests?.length ?? 0} pending request{requests?.length !== 1 ? "s" : ""}
          </p>
        </div>
      </div>

      {isLoading ? (
        <div className="h-40 flex items-center justify-center">
          <div className="w-6 h-6 border-2 border-green-500/30 border-t-green-500 rounded-full animate-spin" />
        </div>
      ) : !requests?.length ? (
        <div className="glass border border-white/10 rounded-2xl p-12 text-center space-y-2">
          <Clock className="w-10 h-10 text-muted-foreground mx-auto" />
          <p className="text-white font-semibold">No pending requests</p>
          <p className="text-sm text-muted-foreground">When someone sends you a request, it will appear here.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {requests.map((req) => {
            const initials = req.sender.name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2);
            return (
              <div
                key={req._id}
                className="glass border border-white/10 rounded-2xl p-5 flex items-center gap-4 hover:bg-white/5 transition-all"
              >
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                  {req.sender.avatar ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={req.sender.avatar} alt={req.sender.name} className="w-full h-full rounded-full object-cover" />
                  ) : initials}
                </div>

                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-white text-sm">{req.sender.name}</p>
                  <p className="text-xs text-muted-foreground">@{req.sender.username}</p>
                  {req.sender.bio && (
                    <p className="text-xs text-white/50 mt-1 italic line-clamp-1">{req.sender.bio}</p>
                  )}
                </div>

                <div className="flex items-center gap-2 flex-shrink-0">
                  <button
                    onClick={() => accept(req._id)}
                    disabled={accepting || rejecting}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-green-500/10 text-green-400 border border-green-500/20 hover:bg-green-500/20 transition-all disabled:opacity-50"
                  >
                    <Check className="w-3.5 h-3.5" /> Accept
                  </button>
                  <button
                    onClick={() => reject(req._id)}
                    disabled={accepting || rejecting}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-red-500/5 text-red-400 border border-red-500/15 hover:bg-red-500/10 transition-all disabled:opacity-50"
                  >
                    <X className="w-3.5 h-3.5" /> Reject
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
